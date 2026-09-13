import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getCurrentUserSession, hasRole } from '@/lib/auth';
import { computeEventHash, sha256 } from '@/core/blockchain/hash-engine';
import { BlockchainLedgerService } from '@/core/blockchain/ledger-service';

export async function POST(req: Request) {
  try {
    const session = await getCurrentUserSession();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const isQA = hasRole(session, ['ROLE_WAREHOUSE_QA', 'ROLE_ADMIN']);
    if (!isQA) {
      return NextResponse.json({ error: 'Forbidden. Warehouse QA Verifier role required.' }, { status: 403 });
    }

    const body = await req.json();
    const {
      allocationId,
      decision, // APPROVED, REVISION_REQUESTED
      cuppingScore,
      defectCountPrimary,
      defectCountSecondary,
      moisturePercent,
      flavorNotes,
      remarks,
    } = body;

    if (!allocationId || !decision) {
      return NextResponse.json({ error: 'Allocation ID and decision are required' }, { status: 400 });
    }

    const allocation = await prisma.warehouseAllocation.findUnique({
      where: { id: allocationId },
      include: {
        parentLot: true,
      },
    });

    if (!allocation) {
      return NextResponse.json({ error: 'Allocation not found' }, { status: 404 });
    }

    if (!allocation.specialtyChildLotId) {
      return NextResponse.json({ error: 'Specialty child lot not found on allocation' }, { status: 404 });
    }

    const specialtyLot = await prisma.lot.findUnique({
      where: { id: allocation.specialtyChildLotId },
      include: { events: { orderBy: { timestamp: 'desc' }, take: 1 } },
    });

    if (!specialtyLot) {
      return NextResponse.json({ error: 'Specialty lot record not found' }, { status: 404 });
    }

    const newStatus = decision === 'APPROVED' ? 'VERIFIED' : 'REVISION_REQUIRED';

    // 1. Digital Signature of QA Verifier
    const signaturePayload = `${decision}:WAREHOUSE_QA:${allocation.id}:${session.userId}:${cuppingScore || 86}:${Date.now()}`;
    const signatureHash = '0x' + sha256(signaturePayload);

    // 2. Create Quality Grade record
    await prisma.qualityGrade.create({
      data: {
        lotId: specialtyLot.id,
        cuppingScore: cuppingScore ? parseFloat(cuppingScore) : 86.5,
        defectCountPrimary: defectCountPrimary ? parseInt(defectCountPrimary) : 0,
        defectCountSecondary: defectCountSecondary ? parseInt(defectCountSecondary) : 2,
        moistureContentPercent: moisturePercent ? parseFloat(moisturePercent) : 11.2,
        flavorNotes: flavorNotes || 'Chocolate, Citrus, Floral Jasmine, Caramel',
        graderName: session.name,
      },
    });

    // 3. Create Verification record
    const verification = await prisma.verification.create({
      data: {
        lotId: specialtyLot.id,
        stage: 'WAREHOUSE_QA',
        verifierUserId: session.userId,
        status: decision,
        remarks: remarks || `Warehouse QA Export inspection completed. Cupping: ${cuppingScore || 86.5} pts. Flavor: ${flavorNotes || 'Specialty'}.`,
        signatureHash,
      },
    });

    // 4. Update Specialty Lot status to VERIFIED
    const updatedSpecialtyLot = await prisma.lot.update({
      where: { id: specialtyLot.id },
      data: { status: newStatus },
    });

    // 5. Update Allocation status
    await prisma.warehouseAllocation.update({
      where: { id: allocation.id },
      data: { status: decision === 'APPROVED' ? 'VERIFIED_FOR_EXPORT' : 'REVISION_REQUIRED' },
    });

    // 6. Cryptographic Event Hashing
    const lastEvent = specialtyLot.events[0];
    const previousEventHash = lastEvent ? lastEvent.eventHash : 'GENESIS_EVENT_BLOCK_00000000000000000000000000000000';
    const eventPayload = {
      allocationCode: allocation.allocationCode,
      specialtyLotCode: specialtyLot.lotCode,
      decision,
      newStatus,
      cuppingScore: cuppingScore || 86.5,
      signatureHash,
    };
    const now = new Date();
    const eventHash = computeEventHash({
      previousHash: previousEventHash,
      eventType: decision === 'APPROVED' ? 'EXPORT_QUALITY_VERIFIED' : 'EXPORT_REVISION_REQUESTED',
      payload: eventPayload,
      timestamp: now,
      actorUserId: session.userId,
    });

    await prisma.lotEvent.create({
      data: {
        lotId: specialtyLot.id,
        eventType: decision === 'APPROVED' ? 'EXPORT_QUALITY_VERIFIED' : 'EXPORT_REVISION_REQUESTED',
        actorUserId: session.userId,
        organizationId: session.organizationId || specialtyLot.organizationId,
        payloadJson: JSON.stringify(eventPayload),
        previousEventHash,
        eventHash,
        timestamp: now,
      },
    });

    // 7. Anchor to Blockchain Ledger
    let blockchainReceipt = null;
    if (decision === 'APPROVED') {
      blockchainReceipt = await BlockchainLedgerService.anchorEvent({
        lotId: specialtyLot.id,
        eventHash,
        payload: eventPayload,
      });
    }

    // 8. Audit Log
    await prisma.auditLog.create({
      data: {
        eventId: eventHash,
        userId: session.userId,
        roleCode: 'ROLE_WAREHOUSE_QA',
        organizationId: session.organizationId || specialtyLot.organizationId,
        action: 'VERIFY',
        entityType: 'Lot',
        entityId: specialtyLot.id,
        newValueJson: JSON.stringify({
          status: newStatus,
          cuppingScore: cuppingScore || 86.5,
          signatureHash,
          blockNumber: blockchainReceipt?.blockNumber,
        }),
        eventHash,
      },
    });

    return NextResponse.json({
      success: true,
      lot: updatedSpecialtyLot,
      verification,
      blockchainReceipt,
    });
  } catch (error: any) {
    console.error('QA verify error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
