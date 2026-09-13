import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getCurrentUserSession, hasRole } from '@/lib/auth';
import { computeEventHash, canonicalStringify } from '@/core/blockchain/hash-engine';

export async function GET(req: Request) {
  try {
    const session = await getCurrentUserSession();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const status = searchParams.get('status');
    const lotType = searchParams.get('lotType');

    const isAdmin = hasRole(session, ['ROLE_ADMIN']);
    const where: any = {};

    if (!isAdmin && session.organizationId) {
      where.organizationId = session.organizationId;
    }
    if (status) where.status = status;
    if (lotType) where.lotType = lotType;

    const lots = await prisma.lot.findMany({
      where,
      include: {
        organization: true,
        verifications: {
          include: { verifierUser: { select: { name: true, email: true } } },
          orderBy: { verifiedAt: 'desc' },
        },
        events: {
          orderBy: { timestamp: 'desc' },
          take: 5,
        },
        blockchainTx: {
          orderBy: { blockNumber: 'desc' },
          take: 1,
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json({ lots });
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
    const { lotCode, lotType, quantity, unit, brixValue, metadata } = body;

    if (!lotCode || !lotType || !quantity) {
      return NextResponse.json({ error: 'Lot code, lot type, and quantity are required' }, { status: 400 });
    }

    const orgId = session.organizationId;
    if (!orgId) {
      return NextResponse.json({ error: 'User does not belong to any active organization' }, { status: 400 });
    }

    // Check duplicate
    const existing = await prisma.lot.findUnique({ where: { lotCode } });
    if (existing) {
      return NextResponse.json({ error: 'A Lot with this Code already exists' }, { status: 400 });
    }

    const lot = await prisma.lot.create({
      data: {
        lotCode,
        lotType,
        status: 'RECORDED', // Initial status is always RECORDED (🟠)
        initialQuantity: parseFloat(quantity),
        currentQuantity: parseFloat(quantity),
        unit: unit || 'kg',
        brixValue: brixValue ? parseFloat(brixValue) : null,
        organizationId: orgId,
        createdByUserId: session.userId,
        metadataJson: metadata ? JSON.stringify(metadata) : null,
      },
    });

    // Generate LOT_CREATED event & cryptographic event hash
    const eventPayload = {
      lotCode: lot.lotCode,
      lotType: lot.lotType,
      initialQuantity: lot.initialQuantity,
      unit: lot.unit,
      brixValue: lot.brixValue,
    };
    const now = new Date();
    const eventHash = computeEventHash({
      previousHash: 'GENESIS_EVENT_BLOCK_00000000000000000000000000000000',
      eventType: 'LOT_CREATED',
      payload: eventPayload,
      timestamp: now,
      actorUserId: session.userId,
    });

    await prisma.lotEvent.create({
      data: {
        lotId: lot.id,
        eventType: 'LOT_CREATED',
        actorUserId: session.userId,
        organizationId: orgId,
        payloadJson: JSON.stringify(eventPayload),
        previousEventHash: 'GENESIS_EVENT_BLOCK_00000000000000000000000000000000',
        eventHash,
        timestamp: now,
      },
    });

    // Write to Audit Trail
    await prisma.auditLog.create({
      data: {
        eventId: eventHash,
        userId: session.userId,
        roleCode: session.roles[0] || 'ROLE_USER',
        organizationId: orgId,
        action: 'CREATE',
        entityType: 'Lot',
        entityId: lot.id,
        newValueJson: JSON.stringify(lot),
        eventHash,
      },
    });

    return NextResponse.json({ lot, eventHash }, { status: 201 });
  } catch (error: any) {
    console.error('Create lot error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}