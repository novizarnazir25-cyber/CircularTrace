import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getCurrentUserSession } from '@/lib/auth';
import { QrService } from '@/core/qr/qr-service';
import { computeEventHash } from '@/core/blockchain/hash-engine';
import { BlockchainLedgerService } from '@/core/blockchain/ledger-service';

export async function GET(req: Request) {
  try {
    const session = await getCurrentUserSession();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const lotId = searchParams.get('lotId');

    const where: any = { qrType: 'CONSUMER_B2C' };
    if (lotId) where.lotId = lotId;

    const qrCodes = await prisma.qrCode.findMany({
      where,
      include: {
        lot: true,
      },
      orderBy: { publishedAt: 'desc' },
    });

    return NextResponse.json({ qrCodes });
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
    const { lotId } = body;

    if (!lotId) {
      return NextResponse.json({ error: 'Packaged Lot ID is required' }, { status: 400 });
    }

    const lot = await prisma.lot.findUnique({
      where: { id: lotId },
      include: {
        events: { orderBy: { timestamp: 'desc' }, take: 1 },
        qrCodes: true,
      },
    });

    if (!lot) {
      return NextResponse.json({ error: 'Lot not found' }, { status: 404 });
    }

    if (lot.status !== 'VERIFIED') {
      return NextResponse.json({
        error: `Cannot publish Consumer QR for lot with status '${lot.status}'. Status must be VERIFIED (🟢 QA Approved).`,
      }, { status: 400 });
    }

    // Check if Consumer QR already exists
    const existingConsumerQr = lot.qrCodes.find(q => q.qrType === 'CONSUMER_B2C');
    if (existingConsumerQr) {
      return NextResponse.json({
        success: true,
        qr: existingConsumerQr,
        message: 'Consumer QR already published for this lot.',
      });
    }

    // Generate unique Consumer QR Code: CT-2026-XXXXXX
    const count = await prisma.qrCode.count({ where: { qrType: 'CONSUMER_B2C' } });
    const qrCode = `CT-2026-${String(count + 1).padStart(6, '0')}`;
    const publicTraceUrl = QrService.buildPublicUrl(qrCode);
    const svgData = await QrService.generateSvg(publicTraceUrl);

    // Save QR Code record
    const qrRecord = await prisma.qrCode.create({
      data: {
        qrCode,
        qrType: 'CONSUMER_B2C',
        lotId: lot.id,
        publicTraceUrl,
        svgData,
        publishedByUserId: session.userId,
        isPublished: true,
      },
    });

    // Update lot status to PUBLISHED
    await prisma.lot.update({
      where: { id: lot.id },
      data: { status: 'PUBLISHED' },
    });

    // Compute Cryptographic Event Hash
    const lastEvent = lot.events[0];
    const previousEventHash = lastEvent ? lastEvent.eventHash : 'GENESIS_EVENT_BLOCK_00000000000000000000000000000000';
    const eventPayload = {
      qrCode,
      qrType: 'CONSUMER_B2C',
      publicTraceUrl,
      packagedLotCode: lot.lotCode,
      publishedBy: session.name,
      publishedAt: new Date().toISOString(),
    };
    const now = new Date();
    const eventHash = computeEventHash({
      previousHash: previousEventHash,
      eventType: 'CONSUMER_QR_PUBLISHED',
      payload: eventPayload,
      timestamp: now,
      actorUserId: session.userId,
    });

    await prisma.lotEvent.create({
      data: {
        lotId: lot.id,
        eventType: 'CONSUMER_QR_PUBLISHED',
        actorUserId: session.userId,
        organizationId: session.organizationId || lot.organizationId,
        payloadJson: JSON.stringify(eventPayload),
        previousEventHash,
        eventHash,
        timestamp: now,
      },
    });

    // Anchor to Blockchain Ledger
    const blockchainReceipt = await BlockchainLedgerService.anchorEvent({
      lotId: lot.id,
      eventHash,
      payload: eventPayload,
    });

    // Audit Log
    await prisma.auditLog.create({
      data: {
        eventId: eventHash,
        userId: session.userId,
        roleCode: session.roles?.[0] || 'ROLE_ROASTERY_VERIFIER',
        organizationId: session.organizationId || lot.organizationId,
        action: 'PUBLISH_QR',
        entityType: 'Lot',
        entityId: lot.id,
        newValueJson: JSON.stringify({
          qrCode,
          publicTraceUrl,
          blockNumber: blockchainReceipt?.blockNumber,
        }),
        eventHash,
      },
    });

    return NextResponse.json({
      success: true,
      qr: qrRecord,
      blockchainReceipt,
    }, { status: 201 });
  } catch (error: any) {
    console.error('Publish consumer QR error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
