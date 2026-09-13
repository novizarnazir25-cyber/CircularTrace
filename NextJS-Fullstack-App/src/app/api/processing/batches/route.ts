import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getCurrentUserSession } from '@/lib/auth';
import { MassBalanceEngine } from '@/core/mass-balance/mass-balance-engine';
import { computeEventHash } from '@/core/blockchain/hash-engine';

export async function GET() {
  try {
    const session = await getCurrentUserSession();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const batches = await prisma.processingBatch.findMany({
      include: {
        inputLot: true,
        outputLot: {
          include: {
            verifications: {
              include: { verifierUser: { select: { name: true } } },
              orderBy: { verifiedAt: 'desc' },
            },
          },
        },
        wasteRecords: true,
        materialBalance: true,
        organization: true,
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
      method,
      inputWeightKg,
      waterUsedLiters,
      energyUsedKwh,
      fermentationHours,
      fermentationTempC,
      dryingMethod,
      dryingDays,
      finalMoisturePercent,
      greenBeanWeightKg,
      wasteItems, // Array of { wasteType, quantity, destination, valorizedQuantity, valorizationMethod }
      notes,
    } = body;

    if (!inputLotId || !method || !inputWeightKg || !greenBeanWeightKg) {
      return NextResponse.json({ error: 'Input lot, method, input weight, and green bean output weight are required' }, { status: 400 });
    }

    const inputLot = await prisma.lot.findUnique({
      where: { id: inputLotId },
      include: { events: { orderBy: { timestamp: 'desc' }, take: 1 } },
    });

    if (!inputLot) {
      return NextResponse.json({ error: 'Input Cherry Lot not found' }, { status: 404 });
    }

    if (inputLot.status !== 'VERIFIED') {
      return NextResponse.json({ error: 'Cannot process unverified Cherry Lot! Status must be VERIFIED (🟢).' }, { status: 400 });
    }

    const orgId = session.organizationId || inputLot.organizationId;
    const countBatches = await prisma.processingBatch.count();
    const batchCode = `PB-2026-${String(countBatches + 1).padStart(4, '0')}`;

    const inputWeight = parseFloat(inputWeightKg);
    const greenBeanWeight = parseFloat(greenBeanWeightKg);

    // 1. Calculate Material Balance & Circular Valorization Rate
    const balanceResult = MassBalanceEngine.calculate(inputWeight, greenBeanWeight, wasteItems || []);

    // 2. Generate Child Green Bean Lot (CT-ID-SLK-GB-2026-XXXXXX)
    const countLots = await prisma.lot.count();
    const childLotCode = `CT-ID-SLK-GB-2026-${String(countLots + 1).padStart(6, '0')}`;

    const childLot = await prisma.lot.create({
      data: {
        lotCode: childLotCode,
        lotType: 'GREEN_BEAN',
        status: 'RECORDED', // Initial status is 🟠 RECORDED pending processor verification
        initialQuantity: greenBeanWeight,
        currentQuantity: greenBeanWeight,
        unit: 'kg',
        organizationId: orgId,
        createdByUserId: session.userId,
        metadataJson: JSON.stringify({
          batchCode,
          processingMethod: method,
          parentCherryLot: inputLot.lotCode,
          fermentation: `${fermentationHours || 0} hrs @ ${fermentationTempC || 20}°C`,
          drying: `${dryingMethod || 'Sun Drying'} (${dryingDays || 14} days)`,
          finalMoisture: `${finalMoisturePercent || 11.5}%`,
          yieldPercent: `${balanceResult.yieldPercent}%`,
          circularValorizationPercent: `${balanceResult.valorizationPercent}%`,
        }),
      },
    });

    // 3. Create Processing Batch record
    const batch = await prisma.processingBatch.create({
      data: {
        batchCode,
        inputLotId: inputLot.id,
        outputLotId: childLot.id,
        method,
        startDate: new Date(),
        endDate: new Date(),
        inputWeightKg: inputWeight,
        waterUsedLiters: waterUsedLiters ? parseFloat(waterUsedLiters) : 0,
        energyUsedKwh: energyUsedKwh ? parseFloat(energyUsedKwh) : 0,
        fermentationHours: fermentationHours ? parseFloat(fermentationHours) : null,
        fermentationTempC: fermentationTempC ? parseFloat(fermentationTempC) : null,
        dryingMethod: dryingMethod || 'Raised African Beds',
        dryingDays: dryingDays ? parseInt(dryingDays) : 14,
        finalMoisturePercent: finalMoisturePercent ? parseFloat(finalMoisturePercent) : 11.2,
        greenBeanWeightKg: greenBeanWeight,
        status: 'COMPLETED',
        processorUserId: session.userId,
        organizationId: orgId,
        notes: notes || '',
      },
    });

    // 4. Create Waste Records
    if (wasteItems && Array.isArray(wasteItems)) {
      for (const item of wasteItems) {
        const q = parseFloat(item.quantity) || 0;
        const v = parseFloat(item.valorizedQuantity) || 0;
        const rate = q > 0 ? (v / q) * 100 : 0;

        await prisma.wasteRecord.create({
          data: {
            batchId: batch.id,
            wasteType: item.wasteType,
            quantity: q,
            unit: item.unit || 'kg',
            destination: item.destination || 'VALORIZED',
            valorizedQuantity: v,
            valorizationMethod: item.valorizationMethod || 'COMPOST',
            valorizationRate: parseFloat(rate.toFixed(2)),
          },
        });
      }
    }

    // 5. Create Material Balance Record
    await prisma.materialBalance.create({
      data: {
        batchId: batch.id,
        inputCherryKg: balanceResult.inputCherryKg,
        greenBeanYieldKg: balanceResult.greenBeanYieldKg,
        byProductsTotalKg: balanceResult.byProductsTotalKg,
        wasteTotalKg: balanceResult.wasteTotalKg,
        processLossKg: balanceResult.processLossKg,
        yieldPercent: balanceResult.yieldPercent,
        valorizationPercent: balanceResult.valorizationPercent,
        lossPercent: balanceResult.lossPercent,
        isBalanced: balanceResult.isBalanced,
        anomalyWarning: balanceResult.anomalyWarning,
      },
    });

    // 6. Connect Lot Genealogy DAG (Parent Lot -> Child Lot)
    await prisma.lotRelationship.create({
      data: {
        parentLotId: inputLot.id,
        childLotId: childLot.id,
        transformationType: 'PROCESSING',
        yieldPercent: balanceResult.yieldPercent,
        lossPercent: balanceResult.lossPercent,
        notes: `Postharvest Processing Method: ${method}. Output: ${childLot.lotCode}.`,
      },
    });

    // 7. Cryptographic Event Hashing
    const lastEvent = inputLot.events[0];
    const previousEventHash = lastEvent ? lastEvent.eventHash : 'GENESIS_EVENT_BLOCK_00000000000000000000000000000000';
    const eventPayload = {
      batchCode: batch.batchCode,
      parentLotCode: inputLot.lotCode,
      childLotCode: childLot.lotCode,
      method,
      inputWeightKg: inputWeight,
      greenBeanWeightKg: greenBeanWeight,
      yieldPercent: balanceResult.yieldPercent,
      valorizationPercent: balanceResult.valorizationPercent,
    };
    const now = new Date();
    const eventHash = computeEventHash({
      previousHash: previousEventHash,
      eventType: 'PROCESSING_COMPLETED',
      payload: eventPayload,
      timestamp: now,
      actorUserId: session.userId,
    });

    await prisma.lotEvent.create({
      data: {
        lotId: childLot.id,
        eventType: 'PROCESSING_COMPLETED',
        actorUserId: session.userId,
        organizationId: orgId,
        payloadJson: JSON.stringify(eventPayload),
        previousEventHash,
        eventHash,
        timestamp: now,
      },
    });

    // 8. Audit Log
    await prisma.auditLog.create({
      data: {
        eventId: eventHash,
        userId: session.userId,
        roleCode: session.roles[0] || 'ROLE_PROCESSOR',
        organizationId: orgId,
        action: 'CREATE',
        entityType: 'ProcessingBatch',
        entityId: batch.id,
        newValueJson: JSON.stringify({ batch, materialBalance: balanceResult }),
        eventHash,
      },
    });

    const fullBatch = await prisma.processingBatch.findUnique({
      where: { id: batch.id },
      include: {
        wasteRecords: true,
        materialBalance: true,
        outputLot: true,
      },
    });

    return NextResponse.json({
      success: true,
      batch: fullBatch,
      childLot,
      balanceResult,
      eventHash,
    }, { status: 201 });
  } catch (error: any) {
    console.error('Processing batch creation error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
