import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getCurrentUserSession } from '@/lib/auth';

export async function GET(req: Request) {
  try {
    const session = await getCurrentUserSession();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const lotId = searchParams.get('lotId');

    const where: any = {};
    if (lotId) where.lotId = lotId;

    const scores = await prisma.csdiScore.findMany({
      where,
      include: {
        lot: {
          select: {
            lotCode: true,
            lotType: true,
            status: true,
            currentQuantity: true,
            unit: true,
            organization: { select: { name: true } },
          },
        },
      },
      orderBy: { calculatedAt: 'desc' },
    });

    return NextResponse.json({ scores });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
