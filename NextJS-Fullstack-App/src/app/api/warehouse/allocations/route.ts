import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getCurrentUserSession } from '@/lib/auth';
import { AllocationEngine } from '@/core/warehouse/allocation-engine';
import { computeEventHash } from '@/core/blockchain/hash-engine';

export async function GET() {
  try {
    const session = await getCurrentUserSession();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const allocations = await prisma.warehouseAllocation.findMany({
      include: {
        parentLot: true,
        warehouseUser: { select: { name: true, email: true } },
        organization: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json({ allocations });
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
      parentLotId,
      specialtyWeightKg,
      lowGradeWeightKg,
      rejectWeightKg,
      notes,
    } = body;

    if (!parentLotId) {
      return NextResponse.json({ error: 'Parent Green Bean Lot ID is required' }, { status: 400 });
    }

    const parentLot = await prisma.lot.findUnique({
      where: { id: parentLotId },
      include: { events: { orderBy: { timestamp: 'desc' }, take: 1 } },
    });

    if (!parentLot) {
      return NextResponse.json({ error: 'Parent Green Bean Lot not found' }, { status: 404 });
    }

    if (parentLot.status !== 'VERIFIED') {
      return NextResponse.json({
        error: 'Cannot allocate unverified Green Bean Lot! Status must be VERIFIED (🟢).',
      }, { status: 400 });
    }

    const sWeight = parseFloat(specialtyWeightKg) || 0;
    const lgWeight = parseFloat(lowGradeWeightKg) || 0;
    const rWeight = parseFloat(rejectWeightKg) || 0;

    // 1. Run Domain Allocation Engine
    const result = AllocationEngine.allocate({
      parentLotCode: parentLot.lotCode,
      totalInputWeightKg: parentLot.currentQuantity,
      specialtyWeightKg: sWeight,
      lowGradeWeightKg: lgWeight,
      rejectWeightKg: rWeight,
    });

    if (!result.isBalanced) {
      return NextResponse.json({ error: result.errorMessage }, { status: 400 });
    }

    const orgId = session.organizationId || parentLot.organizationId;
    const countAllocations = await prisma.warehouseAllocation.count();
    const allocationCode = `ALC-2026-${String(countAllocations + 1).padStart(4, '0')}`;

    // 2. Create Child Specialty Lot
    const specialtyLot = await prisma.lot.create({
      data: {
        lotCode: result.childLotCodes.specialty,
        lotType: 'GREEN_BEAN_SPECIALTY',
        status: 'RECORDED', // 🟠 RECORDED pending QA verification
        initialQuantity: sWeight,
        currentQuantity: sWeight,
        unit: 'kg',
        organizationId: orgId,
        createdByUserId: session.userId,
        metadataJson: JSON.stringify({
          allocationCode,
          parentLotCode: parentLot.lotCode,
          grade: 'Specialty Grade 1',
          screenSize: '16-18',
        }),
      },
    });

    // 3. Create Child Low Grade Lot
    const lowGradeLot = await prisma.lot.create({
      data: {
        lotCode: result.childLotCodes.lowGrade,
        lotType: 'GREEN_BEAN_LOW_GRADE',
        status: 'RECORDED',
        initialQuantity: lgWeight,
        currentQuantity: lgWeight,
        unit: 'kg',
        organizationId: orgId,
        createdByUserId: session.userId,
        metadataJson: JSON.stringify({
          allocationCode,
          parentLotCode: parentLot.lotCode,
          grade: 'Commercial Grade 3/4',
        }),
      },
    });

    // 4. Create Child Reject Lot
    const rejectLot = await prisma.lot.create({
      data: {
        lotCode: result.childLotCodes.reject,
        lotType: 'GREEN_BEAN_REJECT',
        status: 'RECORDED',
        initialQuantity: rWeight,
        currentQuantity: rWeight,
        unit: 'kg',
        organizationId: orgId,
        createdByUserId: session.userId,
        metadataJson: JSON.stringify({
          allocationCode,
          parentLotCode: parentLot.lotCode,
          grade: 'Off-grade Defect Biomass',
        }),
      },
    });

    // 5. Connect Lot Relationships (DAG links to Parent)
    await prisma.lotRelationship.create({
      data: {
        parentLotId: parentLot.id,
        childLotId: specialtyLot.id,
        transformationType: 'ALLOCATION_SPECIALTY',
        yieldPercent: result.specialtyRatioPercent,
        notes: `Specialty Green Bean Allocation (${sWeight} kg)`,
      },
    });
    await prisma.lotRelationship.create({
      data: {
        parentLotId: parentLot.id,
        childLotId: lowGradeLot.id,
        transformationType: 'ALLOCATION_LOWGRADE',
        yieldPercent: result.lowGradeRatioPercent,
        notes: `Low Grade Allocation (${lgWeight} kg)`,
      },
    });
    await prisma.lotRelationship.create({
      data: {
        parentLotId: parentLot.id,
        childLotId: rejectLot.id,
        transformationType: 'ALLOCATION_REJECT',
        yieldPercent: result.rejectRatioPercent,
        notes: `Reject Allocation (${rWeight} kg)`,
      },
    });

    // 6. Create Allocation Record
    const allocation = await prisma.warehouseAllocation.create({
      data: {
        allocationCode,
        parentLotId: parentLot.id,
        totalInputWeightKg: parentLot.currentQuantity,
        specialtyWeightKg: sWeight,
        specialtyChildLotId: specialtyLot.id,
        lowGradeWeightKg: lgWeight,
        lowGradeChildLotId: lowGradeLot.id,
        rejectWeightKg: rWeight,
        rejectChildLotId: rejectLot.id,
        isBalanced: true,
        warehouseUserId: session.userId,
        organizationId: orgId,
        status: 'PENDING_QA',
        notes: notes || '',
      },
    });

    // 7. Cryptographic Event Hashing
    const lastEvent = parentLot.events[0];
    const previousEventHash = lastEvent ? lastEvent.eventHash : 'GENESIS_EVENT_BLOCK_00000000000000000000000000000000';
    const eventPayload = {
      allocationCode,
      parentLotCode: parentLot.lotCode,
      specialtyLotCode: specialtyLot.lotCode,
      specialtyWeightKg: sWeight,
      lowGradeWeightKg: lgWeight,
      rejectWeightKg: rWeight,
    };
    const now = new Date();
    const eventHash = computeEventHash({
      previousHash: previousEventHash,
      eventType: 'GREEN_BEAN_ALLOCATED',
      payload: eventPayload,
      timestamp: now,
      actorUserId: session.userId,
    });

    await prisma.lotEvent.create({
      data: {
        lotId: specialtyLot.id,
        eventType: 'GREEN_BEAN_ALLOCATED',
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
        roleCode: session.roles[0] || 'ROLE_WAREHOUSE',
        organizationId: orgId,
        action: 'CREATE',
        entityType: 'WarehouseAllocation',
        entityId: allocation.id,
        newValueJson: JSON.stringify({ allocation, result }),
        eventHash,
      },
    });

    return NextResponse.json({
      success: true,
      allocation,
      specialtyLot,
      lowGradeLot,
      rejectLot,
      result,
      eventHash,
    }, { status: 201 });
  } catch (error: any) {
    console.error('Allocation error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
