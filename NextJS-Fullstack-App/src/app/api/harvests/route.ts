import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getCurrentUserSession } from '@/lib/auth';
import { computeEventHash } from '@/core/blockchain/hash-engine';

export async function GET() {
  try {
    const session = await getCurrentUserSession();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const harvests = await prisma.harvest.findMany({
      include: {
        farm: true,
        farmerUser: { select: { name: true, email: true } },
        lots: {
          include: {
            verifications: {
              include: { verifierUser: { select: { name: true } } },
              orderBy: { verifiedAt: 'desc' },
            },
          },
        },
      },
      orderBy: { harvestDate: 'desc' },
    });

    return NextResponse.json({ harvests });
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
      farmId,
      coffeeVariety,
      cherryWeightKg,
      ripenessPercent,
      harvestMethod,
      notes,
      photoUrls,
    } = body;

    if (!farmId || !cherryWeightKg) {
      return NextResponse.json({ error: 'Farm ID and cherry weight are required' }, { status: 400 });
    }

    const farm = await prisma.farm.findUnique({ where: { id: farmId } });
    if (!farm) {
      return NextResponse.json({ error: 'Farm not found' }, { status: 404 });
    }

    const orgId = session.organizationId;
    if (!orgId) {
      return NextResponse.json({ error: 'User does not belong to an active organization' }, { status: 400 });
    }

    // Generate unique sequential harvest code
    const countHarvests = await prisma.harvest.count();
    const harvestCode = `HV-2026-${String(countHarvests + 1).padStart(4, '0')}`;

    const weight = parseFloat(cherryWeightKg);

    // 1. Create Harvest record
    const harvest = await prisma.harvest.create({
      data: {
        harvestCode,
        farmId: farm.id,
        farmerUserId: session.userId,
        harvestDate: new Date(),
        coffeeVariety: coffeeVariety || farm.coffeeVariety || 'Arabica Typica',
        cherryWeightKg: weight,
        ripenessPercent: ripenessPercent ? parseFloat(ripenessPercent) : 95.0,
        harvestMethod: harvestMethod || 'Selective Red Cherry Hand Picking',
        notes: notes || '',
        photoUrlsJson: photoUrls ? JSON.stringify(photoUrls) : null,
      },
    });

    // 2. Automatically generate linked Coffee Cherry Lot
    const countLots = await prisma.lot.count();
    const lotCode = `CT-ID-SLK-CH-2026-${String(countLots + 1).padStart(6, '0')}`;

    const lot = await prisma.lot.create({
      data: {
        lotCode,
        lotType: 'CHERRY',
        status: 'RECORDED', // Initial status is 🟠 RECORDED
        initialQuantity: weight,
        currentQuantity: weight,
        unit: 'kg',
        organizationId: orgId,
        createdByUserId: session.userId,
        harvestId: harvest.id,
        metadataJson: JSON.stringify({
          harvestCode: harvest.harvestCode,
          farmCode: farm.farmCode,
          farmName: farm.name,
          variety: harvest.coffeeVariety,
          altitude: `${farm.altitudeMeters || 1400} masl`,
          ripeness: `${harvest.ripenessPercent}%`,
        }),
      },
    });

    // 3. Cryptographic event hash for HARVEST_RECORDED
    const eventPayload = {
      harvestCode: harvest.harvestCode,
      lotCode: lot.lotCode,
      farmCode: farm.farmCode,
      variety: harvest.coffeeVariety,
      cherryWeightKg: weight,
      ripenessPercent: harvest.ripenessPercent,
    };
    const now = new Date();
    const eventHash = computeEventHash({
      previousHash: 'GENESIS_EVENT_BLOCK_00000000000000000000000000000000',
      eventType: 'HARVEST_RECORDED',
      payload: eventPayload,
      timestamp: now,
      actorUserId: session.userId,
    });

    await prisma.lotEvent.create({
      data: {
        lotId: lot.id,
        eventType: 'HARVEST_RECORDED',
        actorUserId: session.userId,
        organizationId: orgId,
        payloadJson: JSON.stringify(eventPayload),
        previousEventHash: 'GENESIS_EVENT_BLOCK_00000000000000000000000000000000',
        eventHash,
        timestamp: now,
      },
    });

    // 4. Record to Audit Log
    await prisma.auditLog.create({
      data: {
        eventId: eventHash,
        userId: session.userId,
        roleCode: session.roles[0] || 'ROLE_FARMER',
        organizationId: orgId,
        action: 'CREATE',
        entityType: 'Harvest',
        entityId: harvest.id,
        newValueJson: JSON.stringify({ harvest, lotCode: lot.lotCode }),
        eventHash,
      },
    });

    return NextResponse.json({
      success: true,
      harvest,
      lot,
      eventHash,
    }, { status: 201 });
  } catch (error: any) {
    console.error('Harvest creation error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
