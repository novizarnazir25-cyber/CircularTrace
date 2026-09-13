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

    const isVerifier = hasRole(session, ['ROLE_FARMER_VERIFIER', 'ROLE_ADMIN']);
    if (!isVerifier) {
      return NextResponse.json({ error: 'Forbidden. Farmer Verifier or Admin role required.' }, { status: 403 });
    }

    const body = await req.json();
    const {
      lotId,
      decision,
      brix,
      sampleId,
      instrument,
      bastNumber,
      receivingParty,
      weightKg,
      signatory,
      remarks,
    } = body;

    if (!lotId || !decision) {
      return NextResponse.json({ error: 'Lot ID and decision are required' }, { status: 400 });
    }

    const lot = await prisma.lot.findUnique({
      where: { id: lotId },
      include: {
        events: { orderBy: { timestamp: 'desc' }, take: 1 },
        harvest: { include: { farm: true } },
      },
    });

    if (!lot) {
      return NextResponse.json({ error: 'Lot not found' }, { status: 404 });
    }

    const newStatus = decision === 'APPROVED' ? 'VERIFIED' : 'REVISION_REQUIRED';
    const previousStatus = lot.status;
    const brixVal = brix ? parseFloat(brix) : null;
    const verifiedWeight = weightKg ? parseFloat(weightKg) : lot.currentQuantity;

    // 1. Compute Verifier Digital Signature Hash
    const signaturePayload = `${decision}:FARM:${lot.id}:${session.userId}:${brixVal}:${bastNumber || ''}:${Date.now()}`;
    const signatureHash = '0x' + sha256(signaturePayload);

    // 2. Create Verification record
    const verification = await prisma.verification.create({
      data: {
        lotId: lot.id,
        stage: 'FARM',
        verifierUserId: session.userId,
        status: decision,
        brix: brixVal,
        bastNumber: bastNumber || null,
        remarks: remarks || `Farmer verification completed. Decision: ${decision}. Brix: ${brixVal || 'N/A'} °Bx.`,
        signatureHash,
      },
    });

    // 3. Update Lot status, verified Brix, and verified quantity
    const updatedLot = await prisma.lot.update({
      where: { id: lot.id },
      data: {
        status: newStatus,
        brixValue: brixVal ?? lot.brixValue,
        currentQuantity: verifiedWeight,
      },
    });

    // 4. Create Cryptographic Event Hash
    const lastEvent = lot.events[0];
    const previousEventHash = lastEvent ? lastEvent.eventHash : 'GENESIS_EVENT_BLOCK_00000000000000000000000000000000';
    const eventPayload = {
      lotCode: lot.lotCode,
      decision,
      newStatus,
      brix: brixVal,
      sampleId: sampleId || `SMP-${Date.now()}`,
      instrument: instrument || 'Digital Pocket Refractometer',
      bastNumber: bastNumber || 'BAST-VERIFIED',
      receivingParty: receivingParty || 'Processing Hub',
      verifiedWeightKg: verifiedWeight,
      signatory: signatory || session.name,
      signatureHash,
    };

    const now = new Date();
    const eventHash = computeEventHash({
      previousHash: previousEventHash,
      eventType: decision === 'APPROVED' ? 'BRIX_AND_FARM_VERIFIED' : 'FARM_REVISION_REQUESTED',
      payload: eventPayload,
      timestamp: now,
      actorUserId: session.userId,
    });

    await prisma.lotEvent.create({
      data: {
        lotId: lot.id,
        eventType: decision === 'APPROVED' ? 'BRIX_AND_FARM_VERIFIED' : 'FARM_REVISION_REQUESTED',
        actorUserId: session.userId,
        organizationId: session.organizationId || lot.organizationId,
        payloadJson: JSON.stringify(eventPayload),
        previousEventHash,
        eventHash,
        timestamp: now,
      },
    });

    // 5. If Approved, anchor to blockchain trust layer
    let blockchainReceipt = null;
    if (decision === 'APPROVED') {
      blockchainReceipt = await BlockchainLedgerService.anchorEvent({
        lotId: lot.id,
        eventHash,
        payload: eventPayload,
      });
    }

    // 6. Record to Audit Log
    await prisma.auditLog.create({
      data: {
        eventId: eventHash,
        userId: session.userId,
        roleCode: 'ROLE_FARMER_VERIFIER',
        organizationId: session.organizationId || lot.organizationId,
        action: 'VERIFY',
        entityType: 'Lot',
        entityId: lot.id,
        previousValueJson: JSON.stringify({ status: previousStatus }),
        newValueJson: JSON.stringify({
          status: newStatus,
          decision,
          brix: brixVal,
          bastNumber,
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
    console.error('Farmer verify error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
