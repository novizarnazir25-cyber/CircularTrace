import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getCurrentUserSession, hasRole } from '@/lib/auth';
import { RoastEngine } from '@/core/roastery/roast-engine';
import { computeEventHash } from '@/core/blockchain/hash-engine';

export async function GET() {
  try {
    const session = await getCurrentUserSession();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const batches = await prisma.roastBatch.findMany({
      include: {
        inputLot: true,
        outputLot: true,
        roasterUser: { select: { name: true, email: true } },
        organization: true,
        packagingBatches: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json({ batches });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await getCurrentUserSession();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const {
      inputLotId,
      machineName,
      roastLevel,
      greenWeightKg,
      roastedWeightKg,
      chargeTempC,
      dropTempC,
      firstCrackTimeMin,
      firstCrackTempC,
      totalRoastDurationMin,
      agtronScore,
      notes,
    } = body;

    if (!inputLotId) {
      return NextResponse.json({ error: 'Input Green Bean Lot ID is required' }, { status: 400 });
    }

    const parentLot = await prisma.lot.findUnique({
      where: { id: inputLotId },
      include: { events: { orderBy: { timestamp: 'desc' }, take: 1 } },
    });

    if (!parentLot) {
      return NextResponse.json({ error: 'Parent Lot not found' }, { status: 404 });
    }

    if (parentLot.status !== 'VERIFIED' && parentLot.status !== 'PUBLISHED') {
      return NextResponse.json({
        error: `Cannot roast unverified lot! Status must be VERIFIED or PUBLISHED (Current: ${parentLot.status}).`,
      }, { status: 400 });
    }

    const gWeight = parseFloat(greenWeightKg) || 0;
    const rWeight = parseFloat(roastedWeightKg) || 0;

    if (gWeight > parentLot.currentQuantity) {
      return NextResponse.json({
        error: `Green bean input weight (${gWeight} kg) exceeds available stock (${parentLot.currentQuantity} kg)!`,
      }, { status: 400 });
    }

    // 1. Calculate Roast Metrics using RoastEngine
    const roastMetrics = RoastEngine.calculateRoast({
      parentLotCode: parentLot.lotCode,
      greenWeightKg: gWeight,
      roastedWeightKg: rWeight,
      roastLevel: roastLevel || 'MEDIUM',
      chargeTempC: parseFloat(chargeTempC) || 200,
      dropTempC: parseFloat(dropTempC) || 212,
      firstCrackTimeMin: firstCrackTimeMin ? parseFloat(firstCrackTimeMin) : undefined,
      firstCrackTempC: firstCrackTempC ? parseFloat(firstCrackTempC) : undefined,
      totalRoastDurationMin: parseFloat(totalRoastDurationMin) || 11.5,
    });

    const orgId = session.organizationId || parentLot.organizationId;
    const countRoasts = await prisma.roastBatch.count();
    const roastCode = `RB-2026-${String(countRoasts + 1).padStart(4, '0')}`;

    // 2. Create Child Roasted Bean Lot
    const roastedLot = await prisma.lot.create({
      data: {
        lotCode: roastMetrics.childLotCode,
        lotType: 'ROASTED_BEANS',
        status: 'RECORDED', // 🟠 RECORDED pending Roastery QA
        initialQuantity: rWeight,
        currentQuantity: rWeight,
        unit: 'kg',
        organizationId: orgId,
        createdByUserId: session.userId,
        metadataJson: JSON.stringify({
          roastCode,
          roastLevel: roastLevel || 'MEDIUM',
          machineName: machineName || 'Probat UG22',
          weightLossPercent: roastMetrics.weightLossPercent,
          agtronScore: agtronScore ? parseFloat(agtronScore) : roastMetrics.suggestedAgtron,
        }),
      },
    });

    // 3. Create RoastBatch Record
    const roastBatch = await prisma.roastBatch.create({
      data: {
        roastCode,
        inputLotId: parentLot.id,
        outputLotId: roastedLot.id,
        machineName: machineName || 'Probat UG22',
        roastLevel: roastLevel || 'MEDIUM',
        greenWeightKg: gWeight,
        roastedWeightKg: rWeight,
        weightLossPercent: roastMetrics.weightLossPercent,
        chargeTempC: parseFloat(chargeTempC) || 200,
        firstCrackTimeMin: firstCrackTimeMin ? parseFloat(firstCrackTimeMin) : 9.2,
        firstCrackTempC: firstCrackTempC ? parseFloat(firstCrackTempC) : 196,
        dropTempC: parseFloat(dropTempC) || 212,
        totalRoastDurationMin: parseFloat(totalRoastDurationMin) || 11.5,
        agtronScore: agtronScore ? parseFloat(agtronScore) : roastMetrics.suggestedAgtron,
        status: 'ROASTED',
        roasterUserId: session.userId,
        organizationId: orgId,
        notes,
      },
    });

    // 4. Preserve DAG via LotRelationship
    await prisma.lotRelationship.create({
      data: {
        parentLotId: parentLot.id,
        childLotId: roastedLot.id,
        transformationType: 'ROASTING',
        yieldPercent: 100 - roastMetrics.weightLossPercent,
        lossPercent: roastMetrics.weightLossPercent,
        notes: `Roast batch ${roastCode} (${roastLevel || 'MEDIUM'}) on ${machineName || 'Probat UG22'}. Shrinkage: ${roastMetrics.weightLossPercent}%.`,
      },
    });

    // 5. Deduct green bean lot quantity
    await prisma.lot.update({
      where: { id: parentLot.id },
      data: {
        currentQuantity: Math.max(0, parentLot.currentQuantity - gWeight),
      },
    });

    // 6. Cryptographic Event Hashing
    const lastEvent = parentLot.events[0];
    const previousEventHash = lastEvent ? lastEvent.eventHash : 'GENESIS_EVENT_BLOCK_00000000000000000000000000000000';
    const eventPayload = {
      roastCode,
      parentLotCode: parentLot.lotCode,
      roastedLotCode: roastedLot.lotCode,
      roastLevel: roastLevel || 'MEDIUM',
      greenWeightKg: gWeight,
      roastedWeightKg: rWeight,
      weightLossPercent: roastMetrics.weightLossPercent,
      machineName: machineName || 'Probat UG22',
      roasterUserId: session.userId,
    };
    const now = new Date();
    const eventHash = computeEventHash({
      previousHash: previousEventHash,
      eventType: 'ROASTING_COMPLETED',
      payload: eventPayload,
      timestamp: now,
      actorUserId: session.userId,
    });

    await prisma.lotEvent.create({
      data: {
        lotId: roastedLot.id,
        eventType: 'ROASTING_COMPLETED',
        actorUserId: session.userId,
        organizationId: orgId,
        payloadJson: JSON.stringify(eventPayload),
        previousEventHash,
        eventHash,
        timestamp: now,
      },
    });

    // 7. Audit Log
    await prisma.auditLog.create({
      data: {
        eventId: eventHash,
        userId: session.userId,
        roleCode: session.roles?.[0] || 'ROLE_ROASTERY',
        organizationId: orgId,
        action: 'CREATE',
        entityType: 'RoastBatch',
        entityId: roastBatch.id,
        newValueJson: JSON.stringify({
          roastCode,
          roastedLotCode: roastedLot.lotCode,
          greenWeightKg: gWeight,
          roastedWeightKg: rWeight,
        }),
        eventHash,
      },
    });

    return NextResponse.json({
      success: true,
      batch: roastBatch,
      roastedLot,
      metrics: roastMetrics,
    }, { status: 201 });
  } catch (error: any) {
    console.error('Roast batch error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
