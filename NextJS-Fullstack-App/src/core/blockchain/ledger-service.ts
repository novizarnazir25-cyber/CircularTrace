import { prisma } from '@/lib/db';
import { sha256, computePayloadHash } from './hash-engine';

export interface BlockchainReceipt {
  blockNumber: number;
  txHash: string;
  previousBlockHash: string;
  eventHash: string;
  lotId: string;
  payloadHash: string;
  status: string;
  timestamp: Date;
}

/**
 * Ledger Service (Blockchain Trust Anchor)
 * Implements a pluggable blockchain layer. In prototype/staging it maintains
 * cryptographically linked blocks in the database, fully swappable for Polygon/EVM/Fabric.
 */
export class BlockchainLedgerService {
  /**
   * Anchor a verified traceability event into the blockchain ledger.
   */
  static async anchorEvent(params: {
    lotId: string;
    eventHash: string;
    payload: Record<string, any>;
  }): Promise<BlockchainReceipt> {
    const payloadHash = computePayloadHash(params.payload);
    
    // Fetch last anchored block for chain continuity
    const lastBlock = await prisma.blockchainTransaction.findFirst({
      orderBy: { blockNumber: 'desc' },
    });

    const blockNumber = lastBlock ? lastBlock.blockNumber + 1 : 1;
    const previousBlockHash = lastBlock ? lastBlock.txHash : '0x0000000000000000000000000000000000000000000000000000000000000000';
    
    // Block TxHash = SHA-256(BlockNumber + PreviousBlockHash + EventHash + PayloadHash + Timestamp)
    const timestamp = new Date();
    const rawBlockHeader = `${blockNumber}:${previousBlockHash}:${params.eventHash}:${payloadHash}:${timestamp.toISOString()}`;
    const txHash = '0x' + sha256(rawBlockHeader);

    const record = await prisma.blockchainTransaction.create({
      data: {
        blockNumber,
        txHash,
        previousBlockHash,
        eventHash: params.eventHash,
        lotId: params.lotId,
        payloadHash,
        status: 'CONFIRMED',
        timestamp,
      },
    });

    return record;
  }

  /**
   * Validate the complete cryptographic chain of transactions.
   */
  static async verifyLedgerIntegrity(): Promise<{
    isValid: boolean;
    totalBlocks: number;
    tamperedBlock?: number;
    message: string;
  }> {
    const blocks = await prisma.blockchainTransaction.findMany({
      orderBy: { blockNumber: 'asc' },
    });

    if (blocks.length === 0) {
      return { isValid: true, totalBlocks: 0, message: 'Ledger is empty (Genesis pending).' };
    }

    let expectedPreviousHash = '0x0000000000000000000000000000000000000000000000000000000000000000';

    for (let i = 0; i < blocks.length; i++) {
      const block = blocks[i];
      if (block.previousBlockHash !== expectedPreviousHash) {
        return {
          isValid: false,
          totalBlocks: blocks.length,
          tamperedBlock: block.blockNumber,
          message: `Block #${block.blockNumber} previous hash mismatch! Expected: ${expectedPreviousHash}, Found: ${block.previousBlockHash}`,
        };
      }

      // Recompute txHash
      const rawHeader = `${block.blockNumber}:${block.previousBlockHash}:${block.eventHash}:${block.payloadHash}:${block.timestamp.toISOString()}`;
      const recomputedTxHash = '0x' + sha256(rawHeader);

      if (recomputedTxHash !== block.txHash) {
        return {
          isValid: false,
          totalBlocks: blocks.length,
          tamperedBlock: block.blockNumber,
          message: `Block #${block.blockNumber} header hash altered! Data integrity violation detected.`,
        };
      }

      expectedPreviousHash = block.txHash;
    }

    return {
      isValid: true,
      totalBlocks: blocks.length,
      message: `Ledger verified. All ${blocks.length} blocks are cryptographically sound and tamper-evident.`,
    };
  }
}