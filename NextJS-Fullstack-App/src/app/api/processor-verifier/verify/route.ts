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

    const isVerifier = hasRole(session, ['ROLE_PROCESSOR_VERIFIER', 'ROLE_ADMIN']);
    if (!isVerifier) {
      return NextResponse.json({ error: 'Forbidden. Processor Verifier or Admin role required.' }, { status: 403 });
    }

    const body = await req.json();
    const {
      batchId,
      decision, // APPROVED, REVISION_REQUESTED
      inspectedMoisturePercent,
      massBalanceAuditStatus, // VALIDATED, DISCREPANCY
      remarks,
    } = body;

    if (!batchId || !decision) {
      return NextResponse.json({ error: 'Batch ID and decision are required' }, { status: 400 });
    }

    const batch = await prisma.processingBatch.findUnique({
      where: { id: batchId },
      include: {
        outputLot: {
          include: { events: { orderBy: { timestamp: 'desc' }, take: 1 } },
        },
        inputLot: true,
        materialBalance: true,
        wasteRecords: true,
      },
    });

    if (!batch || !batch.outputLot) {
      return NextResponse.json({ error: 'Processing batch or output lot not found' }, { status: 404 });
    }

    const childLot = batch.outputLot;
    const newStatus = decision === 'APPROVED' ? 'VERIFIED' : 'REVISION_REQUIRED';
    const previousStatus = childLot.status;

    // 1. Digital Signature of Processor Verifier
    const signaturePayload = `${decision}:PROCESSOR:${batch.id}:${childLot.id}:${session.userId}:${inspectedMoisturePercent || ''}:${Date.now()}`;
    const signatureHash = '0x' + sha256(signaturePayload);

    // 2. Create Verification record
    const verification = await prisma.verification.create({
      data: {
        lotId: childLot.id,
        stage: 'PROCESSING',
        verifierUserId: session.userId,
        status: decision,
        remarks: remarks || `Processor verification completed. Decision: ${decision}. Moisture: ${inspectedMoisturePercent || batch.finalMoisturePercent}%. Mass Balance Status: ${massBalanceAuditStatus || 'VALIDATED'}.`,
        signatureHash,
      },
    });

    // 3. Update Child Green Bean Lot status
    const updatedLot = await prisma.lot.update({
      where: { id: childLot.id },
      data: {
        status: newStatus,
      },
    });

    // 4. Update Batch status
    await prisma.processingBatch.update({
      where: { id: batch.id },
      data: {
        status: decision === 'APPROVED' ? 'VERIFIED' : 'REVISION_REQUIRED',
        finalMoisturePercent: inspectedMoisturePercent ? parseFloat(inspectedMoisturePercent) : batch.finalMoisturePercent,
      },
    });

    // 5. Cryptographic Event Hashing
    const lastEvent = childLot.events[0];
    const previousEventHash = lastEvent ? lastEvent.eventHash : 'GENESIS_EVENT_BLOCK_00000000000000000000000000000000';
    const eventPayload = {
      batchCode: batch.batchCode,
      greenBeanLotCode: childLot.lotCode,
      decision,
      newStatus,
      yieldPercent: batch.materialBalance?.yieldPercent,
      valorizationPercent: batch.materialBalance?.valorizationPercent,
      signatureHash,
    };
    const now = new Date();
    const eventHash = computeEventHash({
      previousHash: previousEventHash,
      eventType: decision === 'APPROVED' ? 'PROCESS_AND_MASS_BALANCE_VERIFIED' : 'PROCESS_REVISION_REQUESTED',
      payload: eventPayload,
      timestamp: now,
      actorUserId: session.userId,
    });

    await prisma.lotEvent.create({
      data: {
        lotId: childLot.id,
        eventType: decision === 'APPROVED' ? 'PROCESS_AND_MASS_BALANCE_VERIFIED' : 'PROCESS_REVISION_REQUESTED',
        actorUserId: session.userId,
        organizationId: session.organizationId || childLot.organizationId,
        payloadJson: JSON.stringify(eventPayload),
        previousEventHash,
        eventHash,
        timestamp: now,
      },
    });

    // 6. Anchor to Blockchain Ledger
    let blockchainReceipt = null;
    if (decision === 'APPROVED') {
      blockchainReceipt = await BlockchainLedgerService.anchorEvent({
        lotId: childLot.id,
        eventHash,
        payload: eventPayload,
      });
    }

    // 7. Record Immutable Audit Log
    await prisma.auditLog.create({
      data: {
        eventId: eventHash,
        userId: session.userId,
        roleCode: 'ROLE_PROCESSOR_VERIFIER',
        organizationId: session.organizationId || childLot.organizationId,
        action: 'VERIFY',
        entityType: 'Lot',
        entityId: childLot.id,
        previousValueJson: JSON.stringify({ status: previousStatus }),
        newValueJson: JSON.stringify({
          status: newStatus,
          decision,
          batchCode: batch.batchCode,
          signatureHash,
          blockNumber: blockchainReceipt?.blockNumber,
        }),
        eventHash,
      },
    });

    return NextResponse.json({
      success: true,
      lot: updatedLot,
      verification,
      blockchainReceipt,
    });
  } catch (error: any) {
    console.error('Processor verify error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
