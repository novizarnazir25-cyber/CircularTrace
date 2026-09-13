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

    const isVerifier = hasRole(session, ['ROLE_ROASTERY_VERIFIER', 'ROLE_ADMIN']);
    if (!isVerifier) {
      return NextResponse.json({ error: 'Forbidden. Roastery Verifier role required.' }, { status: 403 });
    }

    const body = await req.json();
    const {
      packagingBatchId,
      decision, // APPROVED, REVISION_REQUESTED
      inspectedAgtronScore,
      sealIntegrityPassed,
      netWeightVariancePercent,
      remarks,
    } = body;

    if (!packagingBatchId || !decision) {
      return NextResponse.json({ error: 'Packaging Batch ID and decision are required' }, { status: 400 });
    }

    const pkgBatch = await prisma.packagingBatch.findUnique({
      where: { id: packagingBatchId },
      include: {
        outputLot: {
          include: { events: { orderBy: { timestamp: 'desc' }, take: 1 } },
        },
        roastBatch: true,
      },
    });

    if (!pkgBatch || !pkgBatch.outputLot) {
      return NextResponse.json({ error: 'Packaging Batch or Packaged Lot not found' }, { status: 404 });
    }

    const packagedLot = pkgBatch.outputLot;
    const newStatus = decision === 'APPROVED' ? 'VERIFIED' : 'REVISION_REQUIRED';

    // 1. Digital Signature of Roastery Verifier
    const signaturePayload = `${decision}:ROASTERY:${pkgBatch.id}:${session.userId}:${inspectedAgtronScore || 62}:${Date.now()}`;
    const signatureHash = '0x' + sha256(signaturePayload);

    // 2. Create Verification record
    const verification = await prisma.verification.create({
      data: {
        lotId: packagedLot.id,
        stage: 'ROASTERY',
        verifierUserId: session.userId,
        status: decision,
        remarks: remarks || `Roastery retail packaging audit completed. Agtron: ${inspectedAgtronScore || 62}. Seal: ${sealIntegrityPassed ? 'PASS' : 'FAIL'}. Variance: ${netWeightVariancePercent || 0.2}%.`,
        signatureHash,
      },
    });

    // 3. Update Packaged Lot status
    const updatedPackagedLot = await prisma.lot.update({
      where: { id: packagedLot.id },
      data: { status: newStatus },
    });

    // 4. Update Packaging Batch status
    await prisma.packagingBatch.update({
      where: { id: pkgBatch.id },
      data: { status: newStatus },
    });

    // 5. Cryptographic Event Hashing
    const lastEvent = packagedLot.events[0];
    const previousEventHash = lastEvent ? lastEvent.eventHash : 'GENESIS_EVENT_BLOCK_00000000000000000000000000000000';
    const eventPayload = {
      packagingCode: pkgBatch.packagingCode,
      packagedLotCode: packagedLot.lotCode,
      roastCode: pkgBatch.roastBatch.roastCode,
      decision,
      newStatus,
      inspectedAgtronScore: inspectedAgtronScore || 62,
      sealIntegrityPassed: sealIntegrityPassed !== false,
      signatureHash,
    };
    const now = new Date();
    const eventHash = computeEventHash({
      previousHash: previousEventHash,
      eventType: decision === 'APPROVED' ? 'RETAIL_PACK_VERIFIED' : 'RETAIL_REVISION_REQUESTED',
      payload: eventPayload,
      timestamp: now,
      actorUserId: session.userId,
    });

    await prisma.lotEvent.create({
      data: {
        lotId: packagedLot.id,
        eventType: decision === 'APPROVED' ? 'RETAIL_PACK_VERIFIED' : 'RETAIL_REVISION_REQUESTED',
        actorUserId: session.userId,
        organizationId: session.organizationId || packagedLot.organizationId,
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
        lotId: packagedLot.id,
        eventHash,
        payload: eventPayload,
      });
    }

    // 7. Audit Log
    await prisma.auditLog.create({
      data: {
        eventId: eventHash,
        userId: session.userId,
        roleCode: session.roles?.[0] || 'ROLE_ROASTERY_VERIFIER',
        organizationId: session.organizationId || packagedLot.organizationId,
        action: 'VERIFY',
        entityType: 'PackagingBatch',
        entityId: pkgBatch.id,
        newValueJson: JSON.stringify({
          status: newStatus,
          signatureHash,
          blockNumber: blockchainReceipt?.blockNumber,
        }),
        eventHash,
      },
    });

    return NextResponse.json({
      success: true,
      lot: updatedPackagedLot,
      verification,
      blockchainReceipt,
    });
  } catch (error: any) {
    console.error('Roastery verify error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
