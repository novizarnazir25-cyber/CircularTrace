import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getCurrentUserSession, hasRole } from '@/lib/auth';

export async function GET() {
  try {
    const session = await getCurrentUserSession();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Principal admin can see all organizations. Others only see their own.
    const isAdmin = hasRole(session, ['ROLE_ADMIN']);
    const where = isAdmin ? {} : { id: session.organizationId || '' };

    const organizations = await prisma.organization.findMany({
      where,
      include: {
        _count: {
          select: { users: true, lots: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json({ organizations });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await getCurrentUserSession();
    if (!session || !hasRole(session, ['ROLE_ADMIN'])) {
      return NextResponse.json({ error: 'Forbidden. Only Principal Admin can onboard organizations.' }, { status: 403 });
    }

    const body = await req.json();
    const { businessId, name, type, address, province, district, pic, phone, email, contractNumber } = body;

    if (!businessId || !name || !type) {
      return NextResponse.json({ error: 'Business ID, name, and type are required' }, { status: 400 });
    }

    const existing = await prisma.organization.findUnique({ where: { businessId } });
    if (existing) {
      return NextResponse.json({ error: 'An organization with this Business ID already exists' }, { status: 400 });
    }

    const organization = await prisma.organization.create({
      data: {
        businessId,
        name,
        type,
        address,
        province,
        district,
        pic,
        phone,
        email,
        contractNumber,
        subscriptionStatus: 'ACTIVE',
        isActive: true,
      },
    });

    // Record audit log
    await prisma.auditLog.create({
      data: {
        userId: session.userId,
        roleCode: 'ROLE_ADMIN',
        organizationId: organization.id,
        action: 'CREATE',
        entityType: 'Organization',
        entityId: organization.id,
        newValueJson: JSON.stringify(organization),
      },
    });

    return NextResponse.json({ organization }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}