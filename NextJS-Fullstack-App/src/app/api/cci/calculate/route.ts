import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getCurrentUserSession } from '@/lib/auth';
import {
  CciScoringEngine,
  type CciV3Input,
  type CciV3Pathway,
} from '@/core/cci-engine/cci-scoring-engine';

function mapValorizationMethodToPathway(method?: string | null, destination?: string | null): CciV3Pathway {
  const m = (method || '').toUpperCase();
  const d = (destination || '').toUpperCase();
  if (d === 'LANDFILL' || d === 'DISCHARGED') return 'DISPOSAL_OR_UNUSED';
  if (m === 'NADES_EXTRACT_COMPOST') return 'NADES_EXTRACT_COMPOST';
  if (m === 'COMPOST' || m === 'COMPOST_PULP' || m === 'FERTILIZER' || d === 'COMPOSTED_ONSITE') return 'COMPOST_PULP';
  if (m === 'CASCARA' || m === 'CASCARA_TEA') return 'CASCARA_TEA';
  if (m === 'PARCHMENT_BRIQUETTE' || m === 'BRIQUETTE' || m === 'ENERGY') return 'PARCHMENT_BRIQUETTE';
  if (m === 'BIOMATERIAL' || m === 'ACTIVATED_CARBON' || m === 'BIOCHAR') return 'MATERIAL_BIOLOGICAL';
  return 'DISPOSAL_OR_UNUSED';
}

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
        error: 'Cannot calculate CCI on unverified lot! Lot status must be VERIFIED.',
      }, { status: 400 });
    }

    const batch = lot.processingOutputs[0];
    const balance = batch?.materialBalance;
    const wasteList = batch?.wasteRecords || [];

    // =========================================================================
    // CT-CCI v3.0 (LCA S0-S6 Calibrated) Mode
    // =========================================================================
    if (mode === 'v3' || v3Input) {
      const defaultMoisture: Record<string, number> = {
        COFFEE_PULP: 0.78,
        COFFEE_SKIN: 0.78,
        PARCHMENT: 0.135,
        HUSK: 0.135,
      };

      const derivedFlows = wasteList
        .filter((w) => ['COFFEE_PULP', 'COFFEE_SKIN', 'PARCHMENT', 'HUSK'].includes(w.wasteType))
        .map((w) => {
          const mc = defaultMoisture[w.wasteType] ?? 0.50;
          const dryFactor = 1 - mc;
          return {
            wasteType: w.wasteType,
            generatedDryKg: w.quantity * dryFactor,
            utilizedDryKg: w.valorizedQuantity * dryFactor,
            pathway: mapValorizationMethodToPathway(w.valorizationMethod, w.destination),
            hasVerifiedEvidence: w.valorizedQuantity > 0 && w.destination !== 'LANDFILL',
          };
        });

      const payload: CciV3Input = {
        lotCode: lot.lotCode,
        isVerified: true,
        isMassBalanced: balance ? balance.isBalanced : true,
        supportMaterials: v3Input?.supportMaterials ?? [],
        byproductFlows: v3Input?.byproductFlows ?? derivedFlows,
        waterNewLiters: v3Input?.waterNewLiters ?? (batch ? batch.waterUsedLiters : null),
        waterReusedLiters: v3Input?.waterReusedLiters ?? 0,
        wastewaterTreated: v3Input?.wastewaterTreated ?? true,
        energyTotalKwhEq: v3Input?.energyTotalKwhEq ?? (batch ? batch.energyUsedKwh : null),
        energyRenewableRecoveredKwhEq: v3Input?.energyRenewableRecoveredKwhEq ?? 0,
        hasFlueGasScrubber: v3Input?.hasFlueGasScrubber ?? false,
        safeguards: v3Input?.safeguards,
      };

      const v3Result = CciScoringEngine.calculateV3(payload);
      const persistedScore = v3Result.displayScore ?? v3Result.draftScore ?? 0;

      const cciScore = await prisma.cciScore.create({
        data: {
          lotId: lot.id,
          totalScore: persistedScore,
          category: v3Result.category,
          farmerPillarScore: Number(((v3Result.components.CMI.value ?? 0) * 100).toFixed(1)),
          processorPillarScore: Number(((v3Result.components.BVC.value ?? 0) * 100).toFixed(1)),
          breakdownJson: JSON.stringify({
            formulaVersion: v3Result.formulaVersion,
            status: v3Result.status,
            equalWeightSensitivityScore: v3Result.equalWeightSensitivityScore,
            components: v3Result.components,
            lcaCoupling: v3Result.lcaCoupling,
            safeguardSummary: v3Result.safeguardSummary,
          }),
        },
      });

      await prisma.auditLog.create({
        data: {
          userId: session.userId,
          roleCode: session.roles[0] || 'ROLE_USER',
          organizationId: session.organizationId,
          action: 'CALCULATE_CCI_V3',
          entityType: 'Lot',
          entityId: lot.id,
          newValueJson: JSON.stringify({
            formulaVersion: v3Result.formulaVersion,
            status: v3Result.status,
            score: v3Result.displayScore,
            detectedScenario: v3Result.lcaCoupling.detectedScenario,
            lotCode: lot.lotCode,
          }),
        },
      });

      return NextResponse.json({
        success: true,
        cciScore,
        result: v3Result,
      }, { status: 201 });
    }

    // =========================================================================
    // Legacy v1.0 Mode (Preserved for existing dashboard callers)
    // =========================================================================
    const pulpRecord = wasteList.find((w) => w.wasteType === 'COFFEE_PULP');
    const parchmentRecord = wasteList.find((w) => w.wasteType === 'PARCHMENT');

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
