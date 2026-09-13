import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getCurrentUserSession, hasRole } from '@/lib/auth';
import { computeEventHash, sha256 } from '@/core/blockchain/hash-engine';
import { BlockchainLedgerService } from '@/core/blockchain/ledger-service';

export async function POST(req: Request, { params }: { params: { id: string } }) {
  try {
    const session = await getCurrentUserSession();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const verifierRoles = [
      'ROLE_FARMER_VERIFIER',
      'ROLE_PROCESSOR_VERIFIER',
      'ROLE_WAREHOUSE_QA',
      'ROLE_ROASTERY_VERIFIER',
      'ROLE_ADMIN',
    ];

    if (!hasRole(session, verifierRoles)) {
      return NextResponse.json({ error: 'Forbidden. Verifier role required to execute verification.' }, { status: 403 });
    }

    const lotId = params.id;
    const body = await req.json();
    const { decision, stage, brix, bastNumber, remarks } = body;

    if (!decision || !['APPROVED', 'REJECTED', 'REVISION_REQUESTED'].includes(decision)) {
      return NextResponse.json({ error: 'Valid decision (APPROVED, REJECTED, REVISION_REQUESTED) is required' }, { status: 400 });
    }

    const lot = await prisma.lot.findUnique({
      where: { id: lotId },
      include: { events: { orderBy: { timestamp: 'desc' }, take: 1 } },
    });

    if (!lot) {
      return NextResponse.json({ error: 'Lot not found' }, { status: 404 });
    }

    const newStatus = decision === 'APPROVED' ? 'VERIFIED' : 'REVISION_REQUIRED';
    const previousStatus = lot.status;

    // 1. Digital Signature Hash of Verifier
    const signaturePayload = `${decision}:${stage || 'STAGE'}:${lotId}:${session.userId}:${brix || ''}:${bastNumber || ''}:${Date.now()}`;
    const signatureHash = '0x' + sha256(signaturePayload);

    // 2. Create Verification record
    const verification = await prisma.verification.create({
      data: {
        lotId: lot.id,
        stage: stage || 'VERIFICATION_STAGE',
        verifierUserId: session.userId,
        status: decision,
        brix: brix ? parseFloat(brix) : null,
        bastNumber: bastNumber || null,
        remarks: remarks || '',
        signatureHash,
      },
    });

    // 3. Update Lot status & Brix if provided
    const updatedLot = await prisma.lot.update({
      where: { id: lot.id },
      data: {
        status: newStatus,
        brixValue: brix ? parseFloat(brix) : lot.brixValue,
      },
    });

    // 4. Compute Event Hash (linking previous event)
    const lastEvent = lot.events[0];
    const previousEventHash = lastEvent ? lastEvent.eventHash : 'GENESIS_EVENT_BLOCK_00000000000000000000000000000000';
    const eventPayload = {
      lotCode: lot.lotCode,
      decision,
      newStatus,
      brix: brix ? parseFloat(brix) : null,
      bastNumber,
      signatureHash,
    };
    const now = new Date();
    const eventHash = computeEventHash({
      previousHash: previousEventHash,
      eventType: decision === 'APPROVED' ? 'LOT_VERIFIED' : 'REVISION_REQUESTED',
      payload: eventPayload,
      timestamp: now,
      actorUserId: session.userId,
    });

    await prisma.lotEvent.create({
      data: {
        lotId: lot.id,
        eventType: decision === 'APPROVED' ? 'LOT_VERIFIED' : 'REVISION_REQUESTED',
        actorUserId: session.userId,
        organizationId: session.organizationId || lot.organizationId,
        payloadJson: JSON.stringify(eventPayload),
        previousEventHash,
        eventHash,
        timestamp: now,
      },
    });

    // 5. If APPROVED, Anchor to Blockchain Trust Layer
    let blockchainReceipt = null;
    if (decision === 'APPROVED') {
      blockchainReceipt = await BlockchainLedgerService.anchorEvent({
        lotId: lot.id,
        eventHash,
        payload: eventPayload,
      });
    }

    // 6. Record Immutable Audit Log
    await prisma.auditLog.create({
      data: {
        eventId: eventHash,
        userId: session.userId,
        roleCode: session.roles[0] || 'ROLE_VERIFIER',
        organizationId: session.organizationId || lot.organizationId,
        action: 'VERIFY',
        entityType: 'Lot',
        entityId: lot.id,
        previousValueJson: JSON.stringify({ status: previousStatus }),
        newValueJson: JSON.stringify({ status: newStatus, decision, remarks, signatureHash }),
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
    console.error('Verification error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}