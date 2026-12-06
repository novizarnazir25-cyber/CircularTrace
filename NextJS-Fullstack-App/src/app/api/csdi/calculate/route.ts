import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getCurrentUserSession } from '@/lib/auth';
import { CsdiScoringEngine, type CsdiV3Input } from '@/core/csdi-engine/csdi-scoring-engine';

export async function POST(req: Request) {
  try {
    const session = await getCurrentUserSession();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { lotId, customWeights, mode, v3Input } = body;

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
        error: 'Cannot calculate CSDI on unverified lot! Lot status must be VERIFIED.',
      }, { status: 400 });
    }

    const batch = lot.processingOutputs[0];
    const balance = batch?.materialBalance;

    // =========================================================================
    // CT-SDI v3.0 (LCA S0-S6 Calibrated — 4 Dimensions: E1-E4, S1-S3, Ec1-Ec3, G1-G3)
    // =========================================================================
    if (mode === 'v3' || v3Input) {
      const greenBeanKg = batch?.greenBeanWeightKg || balance?.greenBeanYieldKg || lot.currentQuantity || 1;
      const derivedWaterPerKg = batch ? batch.waterUsedLiters / greenBeanKg : null;
      const derivedEnergyPerKg = batch ? batch.energyUsedKwh / greenBeanKg : null;

      const payload: CsdiV3Input = {
        lotCode: lot.lotCode,
        isVerified: true,
        benchmarks: v3Input?.benchmarks,
        waterNewLitersPerKg: v3Input?.waterNewLitersPerKg ?? derivedWaterPerKg,
        energyFossilKwhEqPerKg: v3Input?.energyFossilKwhEqPerKg ?? derivedEnergyPerKg,
        pollutionControlItemsMet: v3Input?.pollutionControlItemsMet ?? 2,
        lcaWholeSystemGhgKgCo2Eq: v3Input?.lcaWholeSystemGhgKgCo2Eq ?? 3.40,
        laborRightsCompliant: v3Input?.laborRightsCompliant ?? true,
        workersPaidOnTime: v3Input?.workersPaidOnTime ?? 9,
        workersPaidTotal: v3Input?.workersPaidTotal ?? 10,
        familyOnlyLabor: v3Input?.familyOnlyLabor ?? false,
        safetySopItemsMet: v3Input?.safetySopItemsMet ?? 2,
        operatingMarginRatio: v3Input?.operatingMarginRatio ?? 0.21,
        supplierTransOnTime: v3Input?.supplierTransOnTime ?? 18,
        supplierTransDue: v3Input?.supplierTransDue ?? 20,
        kgAcceptedFirstTime: v3Input?.kgAcceptedFirstTime ?? greenBeanKg * 0.95,
        kgShippedFirstTime: v3Input?.kgShippedFirstTime ?? greenBeanKg,
        tracedTransfersComplete: v3Input?.tracedTransfersComplete ?? 19,
        totalLotTransfers: v3Input?.totalLotTransfers ?? 20,
        businessRecordsComplete: v3Input?.businessRecordsComplete ?? (balance?.isBalanced ? 4 : 3),
        remedialActionsDone: v3Input?.remedialActionsDone ?? 2,
        remedialActionsDue: v3Input?.remedialActionsDue ?? 3,
        safeguards: v3Input?.safeguards,
      };

      const v3Result = CsdiScoringEngine.calculateV3(payload);
      const persistedScore = v3Result.displayScore ?? v3Result.draftScore ?? 0;

      const csdiScore = await prisma.csdiScore.create({
        data: {
          lotId: lot.id,
          totalScore: persistedScore,
          category: v3Result.category,
          environmentalScore: Number((v3Result.dimensions.E.score ?? v3Result.dimensions.E.draftScore ?? 0).toFixed(1)),
          economicScore: Number((v3Result.dimensions.Ec.score ?? v3Result.dimensions.Ec.draftScore ?? 0).toFixed(1)),
          socialScore: Number((v3Result.dimensions.S.score ?? v3Result.dimensions.S.draftScore ?? 0).toFixed(1)),
          breakdownJson: JSON.stringify({
            formulaVersion: v3Result.formulaVersion,
            status: v3Result.status,
            coveragePct: v3Result.coveragePct,
            dimensions: v3Result.dimensions,
            indicators: v3Result.indicators,
            safeguardSummary: v3Result.safeguardSummary,
          }),
        },
      });

      await prisma.auditLog.create({
        data: {
          userId: session.userId,
          roleCode: session.roles[0] || 'ROLE_USER',
          organizationId: session.organizationId,
          action: 'CALCULATE_CSDI_V3',
          entityType: 'Lot',
          entityId: lot.id,
          newValueJson: JSON.stringify({
            formulaVersion: v3Result.formulaVersion,
            status: v3Result.status,
            score: v3Result.displayScore,
            category: v3Result.category,
            lotCode: lot.lotCode,
          }),
        },
      });

      return NextResponse.json({
        success: true,
        csdiScore,
        result: v3Result,
      }, { status: 201 });
    }

    // =========================================================================
    // Legacy v1.0 Mode (Preserved for existing dashboard callers)
    // =========================================================================
    const wasteValRate = balance?.valorizationPercent || 90;

    const calculationInput = {
      lotCode: lot.lotCode,
      isVerified: true,
      waterFootprintScore: 92,
      wasteValorizationRate: wasteValRate,
      biodiversityAndShadeScore: 90,
      renewableEnergyPercent: 85,
      farmerPricePremiumPercent: 40,
      specialtyGradeRatio: 88,
      circularByProductRevenue: true,
      cooperativeInclusionScore: 95,
      traceabilityComplianceScore: 100,
      fairLaborAndSafetyScore: 94,
    };

    const result = CsdiScoringEngine.calculate(calculationInput, customWeights);

    const csdiScore = await prisma.csdiScore.create({
      data: {
        lotId: lot.id,
        totalScore: result.totalScore,
        category: result.category,
        environmentalScore: result.environmentalScore,
        economicScore: result.economicScore,
        socialScore: result.socialScore,
        breakdownJson: JSON.stringify(result.pillarBreakdown),
      },
    });

    await prisma.auditLog.create({
      data: {
        userId: session.userId,
        roleCode: session.roles[0] || 'ROLE_USER',
        organizationId: session.organizationId,
        action: 'CALCULATE_CSDI',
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
      csdiScore,
      result,
    }, { status: 201 });
  } catch (error: any) {
    console.error('CSDI calculation error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
