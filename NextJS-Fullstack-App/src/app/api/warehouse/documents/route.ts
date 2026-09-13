import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getCurrentUserSession } from '@/lib/auth';
import { sha256 } from '@/core/blockchain/hash-engine';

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

    const documents = await prisma.exportDocument.findMany({
      where,
      include: { lot: true },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json({ documents });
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
      lotId,
      documentType,
      documentNumber,
      issuer,
      issueDate,
      fileContentSimulated,
    } = body;

    if (!lotId || !documentType || !documentNumber) {
      return NextResponse.json({ error: 'Lot ID, document type, and document number are required' }, { status: 400 });
    }

    // Compute cryptographic SHA-256 file hash
    const rawContent = fileContentSimulated || `${documentType}:${documentNumber}:${issuer}:${Date.now()}`;
    const fileHash = sha256(rawContent);

    const doc = await prisma.exportDocument.create({
      data: {
        lotId,
        documentType,
        documentNumber,
        issuer: issuer || 'Export Inspection Authority',
        issueDate: issueDate ? new Date(issueDate) : new Date(),
        fileHash,
        isVerified: true,
      },
    });

    return NextResponse.json({ document: doc }, { status: 201 });
  } catch (error: any) {
    console.error('Export document error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
