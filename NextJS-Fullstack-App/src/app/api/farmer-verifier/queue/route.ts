import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getCurrentUserSession, hasRole } from '@/lib/auth';

export async function GET() {
  try {
    const session = await getCurrentUserSession();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const isVerifier = hasRole(session, ['ROLE_FARMER_VERIFIER', 'ROLE_ADMIN']);
    if (!isVerifier) {
      return NextResponse.json({ error: 'Forbidden. Farmer Verifier role required.' }, { status: 403 });
    }

    const pendingLots = await prisma.lot.findMany({
      where: {
        lotType: 'CHERRY',
        status: { in: ['RECORDED', 'REVISION_REQUIRED'] },
      },
      include: {
        organization: true,
        harvest: {
          include: {
            farm: {
              include: { polygons: true },
            },
            farmerUser: { select: { name: true, email: true } },
          },
        },
        events: {
          orderBy: { timestamp: 'desc' },
          take: 3,
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json({ pendingLots });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
