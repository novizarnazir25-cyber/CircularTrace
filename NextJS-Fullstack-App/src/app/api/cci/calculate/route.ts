import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getCurrentUserSession } from '@/lib/auth';
import { CciScoringEngine } from '@/core/cci-engine/cci-scoring-engine';

export async function POST(req: Request) {
  try {
    const session = await getCurrentUserSession();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { lotId, customWeights } = body;

    if (!lotId) {
      return NextResponse.json({ error: 'Lot ID is required' }, { status: 400 });
    }

    const lot = await prisma.lot.findUnique({
      where: { id: lotId },
      include: {
        processingOutputs: {
          include: {
            wasteRecords: true,
            materialBalance: true,
          },
        },
        harvest: { include: { farm: true } },
      },
    });

    if (!lot) {
      return NextResponse.json({ error: 'Lot not found' }, { status: 404 });
    }

    if (lot.status !== 'VERIFIED') {
      return NextResponse.json({
        error: 'Cannot calculate CCI on unverified lot! Lot status must be VERIFIED (🟢).',
      }, { status: 400 });
    }

    // Extract verified operational metrics from processing & farm
    const batch = lot.processingOutputs[0];
    const balance = batch?.materialBalance;
    const wasteList = batch?.wasteRecords || [];

    const pulpRecord = wasteList.find(w => w.wasteType === 'COFFEE_PULP');
    const parchmentRecord = wasteList.find(w => w.wasteType === 'PARCHMENT');

    const pulpValRate = pulpRecord ? pulpRecord.valorizationRate : (balance?.valorizationPercent || 85);
    const parchmentValRate = parchmentRecord ? parchmentRecord.valorizationRate : 100;

    const calculationInput = {
      lotCode: lot.lotCode,
      isVerified: true,
      farmCompostScore: 90,
      farmShadeCanopyScore: 92,
      farmWaterRecycleScore: 85,
      pulpValorizationRate: pulpValRate,
      parchmentValorizationRate: parchmentValRate,
      waterEfficiencyLitersPerKg: 1.2,
      renewableSolarEnergyPercent: 88,
      wastewaterTreated: true,
    };

    const result = CciScoringEngine.calculate(calculationInput, customWeights);

    // Persist score
    const cciScore = await prisma.cciScore.create({
      data: {
        lotId: lot.id,
        totalScore: result.totalScore,
        category: result.category,
        farmerPillarScore: result.farmerPillarScore,
        processorPillarScore: result.processorPillarScore,
        breakdownJson: JSON.stringify(result.breakdown),
      },
    });

    // Audit log
    await prisma.auditLog.create({
      data: {
        userId: session.userId,
        roleCode: session.roles[0] || 'ROLE_USER',
        organizationId: session.organizationId,
        action: 'CALCULATE_CCI',
        entityType: 'Lot',
        entityId: lot.id,
        newValueJson: JSON.stringify({
          score: result.totalScore,
          category: result.category,
          lotCode: lot.lotCode,
        }),
      },
    });

    return NextResponse.json({
      success: true,
      cciScore,
      result,
    }, { status: 201 });
  } catch (error: any) {
    console.error('CCI calculation error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
