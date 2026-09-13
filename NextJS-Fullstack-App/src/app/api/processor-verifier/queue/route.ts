import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getCurrentUserSession, hasRole } from '@/lib/auth';

export async function GET() {
  try {
    const session = await getCurrentUserSession();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const isVerifier = hasRole(session, ['ROLE_PROCESSOR_VERIFIER', 'ROLE_ADMIN']);
    if (!isVerifier) {
      return NextResponse.json({ error: 'Forbidden. Processor Verifier role required.' }, { status: 403 });
    }

    const pendingBatches = await prisma.processingBatch.findMany({
      where: {
        outputLot: {
          status: { in: ['RECORDED', 'REVISION_REQUIRED'] },
        },
      },
      include: {
        inputLot: true,
        outputLot: true,
        wasteRecords: true,
        materialBalance: true,
        processorUser: { select: { name: true, email: true } },
        organization: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json({ pendingBatches });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
