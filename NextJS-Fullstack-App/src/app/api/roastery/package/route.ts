import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getCurrentUserSession } from '@/lib/auth';
import { RoastEngine } from '@/core/roastery/roast-engine';
import { computeEventHash } from '@/core/blockchain/hash-engine';

export async function GET() {
  try {
    const session = await getCurrentUserSession();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const batches = await prisma.packagingBatch.findMany({
      include: {
        roastBatch: true,
        inputLot: true,
        outputLot: true,
        packerUser: { select: { name: true, email: true } },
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
      roastBatchId,
      packageSizeGrams,
      packageCount,
      packagingType,
      bestBeforeDate,
      notes,
    } = body;

    if (!roastBatchId) {
      return NextResponse.json({ error: 'Roast Batch ID is required' }, { status: 400 });
    }

    const roastBatch = await prisma.roastBatch.findUnique({
      where: { id: roastBatchId },
      include: {
        outputLot: {
          include: { events: { orderBy: { timestamp: 'desc' }, take: 1 } },
        },
      },
    });

    if (!roastBatch || !roastBatch.outputLot) {
      return NextResponse.json({ error: 'Roast Batch or Roasted Bean Lot not found' }, { status: 404 });
    }

    const roastedLot = roastBatch.outputLot;
    const sizeGrams = parseInt(packageSizeGrams) || 250;
    const countPacks = parseInt(packageCount) || 0;

    // 1. Calculate packaging material balance
    const packMetrics = RoastEngine.calculatePackaging({
      roastedLotCode: roastedLot.lotCode,
      availableRoastedWeightKg: roastedLot.currentQuantity,
      packageSizeGrams: sizeGrams,
      packageCount: countPacks,
      packagingType: packagingType || 'ONE_WAY_VALVE_FOIL',
    });

    if (!packMetrics.isWeightValid) {
      return NextResponse.json({ error: packMetrics.errorMessage }, { status: 400 });
    }

    const orgId = session.organizationId || roastBatch.organizationId;
    const countPackaging = await prisma.packagingBatch.count();
    const packagingCode = `PKG-2026-${String(countPackaging + 1).padStart(4, '0')}`;

    // Default best before: 12 months from now
    const bbDate = bestBeforeDate
      ? new Date(bestBeforeDate)
      : new Date(Date.now() + 365 * 24 * 60 * 60 * 1000);

    // 2. Create Child Packaged Coffee Lot
    const packagedLot = await prisma.lot.create({
      data: {
        lotCode: packMetrics.childLotCode,
        lotType: 'PACKAGED_COFFEE',
        status: 'RECORDED', // 🟠 RECORDED pending Roastery QA verification
        initialQuantity: packMetrics.totalPackWeightKg,
        currentQuantity: packMetrics.totalPackWeightKg,
        unit: 'kg',
        organizationId: orgId,
        createdByUserId: session.userId,
        metadataJson: JSON.stringify({
          packagingCode,
          roastCode: roastBatch.roastCode,
          packageSizeGrams: sizeGrams,
          packageCount: countPacks,
          packagingType: packagingType || 'ONE_WAY_VALVE_FOIL',
          bestBeforeDate: bbDate.toISOString(),
        }),
      },
    });

    // 3. Create PackagingBatch Record
    const pkgBatch = await prisma.packagingBatch.create({
      data: {
        packagingCode,
        roastBatchId: roastBatch.id,
        inputLotId: roastedLot.id,
        outputLotId: packagedLot.id,
        packageSizeGrams: sizeGrams,
        packageCount: countPacks,
        totalWeightKg: packMetrics.totalPackWeightKg,
        packagingType: packagingType || 'ONE_WAY_VALVE_FOIL',
        packedDate: new Date(),
        bestBeforeDate: bbDate,
        status: 'RECORDED',
        packerUserId: session.userId,
        notes,
      },
    });

    // 4. Preserve DAG via LotRelationship
    await prisma.lotRelationship.create({
      data: {
        parentLotId: roastedLot.id,
        childLotId: packagedLot.id,
        transformationType: 'PACKAGING',
        yieldPercent: 100.0,
        notes: `Packaging batch ${packagingCode} (${countPacks} packs @ ${sizeGrams}g). Packaging type: ${packagingType || 'ONE_WAY_VALVE_FOIL'}.`,
      },
    });

    // 5. Deduct roasted bean stock
    await prisma.lot.update({
      where: { id: roastedLot.id },
      data: {
        currentQuantity: packMetrics.remainingRoastedWeightKg,
      },
    });

    // 6. Cryptographic Event Hashing
    const lastEvent = roastedLot.events[0];
    const previousEventHash = lastEvent ? lastEvent.eventHash : 'GENESIS_EVENT_BLOCK_00000000000000000000000000000000';
    const eventPayload = {
      packagingCode,
      roastCode: roastBatch.roastCode,
      roastedLotCode: roastedLot.lotCode,
      packagedLotCode: packagedLot.lotCode,
      packageSizeGrams: sizeGrams,
      packageCount: countPacks,
      totalWeightKg: packMetrics.totalPackWeightKg,
      packagingType: packagingType || 'ONE_WAY_VALVE_FOIL',
      bestBeforeDate: bbDate.toISOString(),
    };
    const now = new Date();
    const eventHash = computeEventHash({
      previousHash: previousEventHash,
      eventType: 'PACKAGING_COMPLETED',
      payload: eventPayload,
      timestamp: now,
      actorUserId: session.userId,
    });

    await prisma.lotEvent.create({
      data: {
        lotId: packagedLot.id,
        eventType: 'PACKAGING_COMPLETED',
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
        entityType: 'PackagingBatch',
        entityId: pkgBatch.id,
        newValueJson: JSON.stringify({
          packagingCode,
          packageCount: countPacks,
          totalWeightKg: packMetrics.totalPackWeightKg,
        }),
        eventHash,
      },
    });

    return NextResponse.json({
      success: true,
      batch: pkgBatch,
      packagedLot,
      metrics: packMetrics,
    }, { status: 201 });
  } catch (error: any) {
    console.error('Packaging error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
