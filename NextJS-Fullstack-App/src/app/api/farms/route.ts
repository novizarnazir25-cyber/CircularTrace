import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getCurrentUserSession } from '@/lib/auth';

export async function GET() {
  try {
    const session = await getCurrentUserSession();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const farms = await prisma.farm.findMany({
      include: {
        polygons: true,
        harvests: {
          orderBy: { harvestDate: 'desc' },
          take: 5,
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json({ farms });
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
      farmCode,
      name,
      village,
      district,
      province,
      areaHa,
      coffeeVariety,
      altitudeMeters,
      plantingYear,
      shadeSystem,
      certification,
      coordinates,
      polygonGeoJson,
    } = body;

    if (!farmCode || !name) {
      return NextResponse.json({ error: 'Farm code and name are required' }, { status: 400 });
    }

    const farm = await prisma.farm.create({
      data: {
        farmCode,
        name,
        village,
        district,
        province,
        areaHa: areaHa ? parseFloat(areaHa) : 1.0,
        coffeeVariety,
        altitudeMeters: altitudeMeters ? parseInt(altitudeMeters) : 1400,
        plantingYear: plantingYear ? parseInt(plantingYear) : 2020,
        shadeSystem: shadeSystem || 'Agroforestry',
        certification: certification || 'Conventional / In-Conversion',
        coordinatesJson: coordinates ? JSON.stringify(coordinates) : null,
      },
    });

    // If polygon is supplied, save to FarmPolygon
    if (polygonGeoJson) {
      await prisma.farmPolygon.create({
        data: {
          farmId: farm.id,
          polygonGeoJson: typeof polygonGeoJson === 'string' ? polygonGeoJson : JSON.stringify(polygonGeoJson),
          totalAreaHa: areaHa ? parseFloat(areaHa) : 1.0,
          isVerified: false,
        },
      });
    }

    // Audit log
    await prisma.auditLog.create({
      data: {
        userId: session.userId,
        roleCode: session.roles[0] || 'ROLE_FARMER',
        organizationId: session.organizationId,
        action: 'CREATE',
        entityType: 'Farm',
        entityId: farm.id,
        newValueJson: JSON.stringify(farm),
      },
    });

    const fullFarm = await prisma.farm.findUnique({
      where: { id: farm.id },
      include: { polygons: true },
    });

    return NextResponse.json({ farm: fullFarm }, { status: 201 });
  } catch (error: any) {
    console.error('Farm creation error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
