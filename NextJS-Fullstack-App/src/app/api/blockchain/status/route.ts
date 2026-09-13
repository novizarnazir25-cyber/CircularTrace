import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { BlockchainLedgerService } from '@/core/blockchain/ledger-service';

export async function GET() {
  try {
    const integrity = await BlockchainLedgerService.verifyLedgerIntegrity();
    const blocks = await prisma.blockchainTransaction.findMany({
      include: {
        lot: { select: { lotCode: true, lotType: true, status: true } },
      },
      orderBy: { blockNumber: 'desc' },
      take: 20,
    });

    return NextResponse.json({
      integrity,
      latestBlocks: blocks,
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}