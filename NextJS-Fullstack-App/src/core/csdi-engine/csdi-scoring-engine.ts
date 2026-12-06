export interface CsdiCalculationInput {
  lotCode: string;
  isVerified: boolean;
  // Environmental Indicators (0 - 100)
  waterFootprintScore: number; // e.g. 88
  wasteValorizationRate: number; // e.g. 92
  biodiversityAndShadeScore: number; // e.g. 90
  renewableEnergyPercent: number; // e.g. 85

  // Economic Indicators (0 - 100)
  farmerPricePremiumPercent: number; // e.g. 35 (% above conventional commodity market)
  specialtyGradeRatio: number; // e.g. 85 (% Specialty Grade 1)
  circularByProductRevenue: boolean; // e.g. true (income from cascara / biochar)

  // Social Indicators (0 - 100)
  cooperativeInclusionScore: number; // e.g. 90
  traceabilityComplianceScore: number; // e.g. 100 (100% Polygon + Brix + BAST)
  fairLaborAndSafetyScore: number; // e.g. 92
}

export interface CsdiResult {
  totalScore: number;
  category: 'Standard' | 'Silver Sustainable' | 'Gold Sustainable' | 'Platinum Sustainable';
  environmentalScore: number;
  economicScore: number;
  socialScore: number;
  pillarBreakdown: {
    environmental: { score: number; weight: number; contribution: number };
    economic: { score: number; weight: number; contribution: number };
    social: { score: number; weight: number; contribution: number };
  };
}

// ============================================================================
// CT-SDI v3.0 (LCA S0-S6 CALIBRATED, 4 DIMENSIONS: E, S, Ec, G — 13 INDICATORS)
// ============================================================================
export type SdiV3Status = 'PUBLISHED' | 'VERIFIED' | 'READY_FOR_REVIEW' | 'DRAFT' | 'BLOCKED';
export type SdiSafeguardStatus = 'PASS' | 'FAIL' | 'UNKNOWN';

export interface SdiV3Benchmarks {
  T_water_L_per_kg: number | null;       // Default BM-E1: 6.0 L/kg GB
  T_energy_fossil_kWh_per_kg: number | null; // Default BM-E2: 0.90 kWh_eq/kg GB
  T_ghg_whole_kg_per_kg: number | null;  // Default BM-E4: 2.88 kg CO2-eq/kg GB (S3 benchmark)
  T_margin_ratio: number | null;         // Default BM-Ec1: 0.20 (20%)
}

export const DEFAULT_SDI_V3_BENCHMARKS: SdiV3Benchmarks = {
  T_water_L_per_kg: 6.0,
  T_energy_fossil_kWh_per_kg: 0.90,
  T_ghg_whole_kg_per_kg: 2.88,
  T_margin_ratio: 0.20,
};

export interface CsdiV3Input {
  lotCode: string;
  isVerified: boolean;
  benchmarks?: Partial<SdiV3Benchmarks>;
  // Dimension E (Environmental — LCA Calibrated)
  waterNewLitersPerKg: number | null;      // E1
  energyFossilKwhEqPerKg: number | null;   // E2
  pollutionControlItemsMet: number | null; // E3 (0..3: IPAL, no open burning/scrubber, leachate & no banned pesticides)
  lcaWholeSystemGhgKgCo2Eq: number | null; // E4 (NEW v3.0 — unallocated whole-system GHG, not allocation artifact)
  // Dimension S (Social)
  laborRightsCompliant: boolean | null;    // S1 (true=100, false=0, null=missing)
  workersPaidOnTime: number | null;        // S2 numerator
  workersPaidTotal: number | null;         // S2 denominator (0 + familyOnly -> NOT_APPLICABLE)
  familyOnlyLabor?: boolean;
  safetySopItemsMet: number | null;        // S3 (0..3: SOP risk, PPE, first-aid/training)
  // Dimension Ec (Economic)
  operatingMarginRatio: number | null;     // Ec1 (revenue - net opex) / revenue (incl. valorization savings/co-products)
  supplierTransOnTime: number | null;      // Ec2 numerator
  supplierTransDue: number | null;         // Ec2 denominator (0 -> NOT_APPLICABLE)
  kgAcceptedFirstTime: number | null;      // Ec3 numerator
  kgShippedFirstTime: number | null;       // Ec3 denominator
  // Dimension G (Governance)
  tracedTransfersComplete: number | null;  // G1 numerator (Lot ID + EUDR Polygon + BAST + Blockchain)
  totalLotTransfers: number | null;        // G1 denominator
  businessRecordsComplete: number | null;  // G2 (0..4: production/mass-balance, inputs, finance, labor)
  remedialActionsDone: number | null;      // G3 numerator
  remedialActionsDue: number | null;       // G3 denominator (0 -> NOT_APPLICABLE)
  // Non-Compensable Safeguards
  safeguards?: {
    FORCED_LABOR: SdiSafeguardStatus;
    CHILD_LABOR: SdiSafeguardStatus;
    DEFORESTATION: SdiSafeguardStatus;
    BANNED_PESTICIDES: SdiSafeguardStatus;
    SEVERE_POLLUTION: SdiSafeguardStatus;
  };
}

export interface SdiIndicatorResult {
  code: string;
  name: string;
  dimension: 'E' | 'S' | 'Ec' | 'G';
  applicable: boolean;
  score: number | null;
}

export interface CsdiV3Result {
  formulaVersion: 'CT-SDI-v3.0-LCA-Calibrated';
  lotCode: string;
  status: SdiV3Status;
  totalScore: number | null; // null if DRAFT
  displayScore: number | null;
  draftScore: number | null;
  coveragePct: number;
  category: 'Standard' | 'Silver Sustainable' | 'Gold Sustainable' | 'Platinum Sustainable';
  dimensions: {
    E: { score: number | null; draftScore: number | null; valid: boolean };
    S: { score: number | null; draftScore: number | null; valid: boolean };
    Ec: { score: number | null; draftScore: number | null; valid: boolean };
    G: { score: number | null; draftScore: number | null; valid: boolean };
  };
  indicators: Record<string, SdiIndicatorResult>;
  safeguardSummary: {
    overall: SdiSafeguardStatus;
    failingIssues: string[];
  };
}

export class CsdiScoringEngine {
  /**
   * Legacy v1.0 Calculation (preserved for full backward compatibility)
   */
  static calculate(input: CsdiCalculationInput, customWeights?: { env?: number; econ?: number; soc?: number }): CsdiResult {
    if (!input.isVerified) {
      throw new Error('Unverified Data Error: CSDI requires verified supply-chain records.');
    }

    const w_env = customWeights?.env ?? 0.40;
    const w_econ = customWeights?.econ ?? 0.30;
    const w_soc = customWeights?.soc ?? 0.30;

    const envScore = (
      input.waterFootprintScore * 0.25 +
      input.wasteValorizationRate * 0.35 +
      input.biodiversityAndShadeScore * 0.20 +
      input.renewableEnergyPercent * 0.20
    );

    const econPremiumScore = Math.min(100, Math.max(0, input.farmerPricePremiumPercent * 2.5));
    const econByProductScore = input.circularByProductRevenue ? 95 : 50;
    const econScore = (
      econPremiumScore * 0.40 +
      input.specialtyGradeRatio * 0.35 +
      econByProductScore * 0.25
    );

    const socScore = (
      input.cooperativeInclusionScore * 0.35 +
      input.traceabilityComplianceScore * 0.40 +
      input.fairLaborAndSafetyScore * 0.25
    );

    const totalRaw = (envScore * w_env) + (econScore * w_econ) + (socScore * w_soc);
    const totalScore = parseFloat(Math.min(100, Math.max(0, totalRaw)).toFixed(1));

    return {
      totalScore,
      category: CsdiScoringEngine.classifyTier(totalScore),
      environmentalScore: parseFloat(envScore.toFixed(1)),
      economicScore: parseFloat(econScore.toFixed(1)),
      socialScore: parseFloat(socScore.toFixed(1)),
      pillarBreakdown: {
        environmental: { score: parseFloat(envScore.toFixed(1)), weight: w_env, contribution: parseFloat((envScore * w_env).toFixed(1)) },
        economic: { score: parseFloat(econScore.toFixed(1)), weight: w_econ, contribution: parseFloat((econScore * w_econ).toFixed(1)) },
        social: { score: parseFloat(socScore.toFixed(1)), weight: w_soc, contribution: parseFloat((socScore * w_soc).toFixed(1)) },
      },
    };
  }

  /**
   * CT-SDI v3.0 (LCA S0-S6 Calibrated) Calculation Engine
   * Formula: CT-SDI = (E + S + Ec + G) / 4
   * 13 Core Indicators: E1-E4 (LCA-coupled), S1-S3, Ec1-Ec3, G1-G3
   */
  static calculateV3(input: CsdiV3Input): CsdiV3Result {
    if (!input.isVerified) {
      throw new Error('Unverified Data Error: CT-SDI v3.0 requires verified supply-chain records.');
    }

    const bm: SdiV3Benchmarks = {
      ...DEFAULT_SDI_V3_BENCHMARKS,
      ...(input.benchmarks || {}),
    };

    const ratioTarget = (val: number | null, target: number | null): number | null => {
      if (val === null || target === null || target <= 0) return null;
      if (val <= 0) return 100;
      return Number((100 * Math.min(1.0, target / val)).toFixed(6));
    };

    const propScore = (num: number | null, den: number | null): number | null => {
      if (num === null || den === null || den <= 0) return null;
      const clamped = Math.max(0, Math.min(den, num));
      return Number(((clamped / den) * 100).toFixed(6));
    };

    const indicators: Record<string, SdiIndicatorResult> = {
      E1: {
        code: 'E1', name: 'Intensitas air baru', dimension: 'E', applicable: true,
        score: ratioTarget(input.waterNewLitersPerKg, bm.T_water_L_per_kg),
      },
      E2: {
        code: 'E2', name: 'Intensitas energi fosil', dimension: 'E', applicable: true,
        score: ratioTarget(input.energyFossilKwhEqPerKg, bm.T_energy_fossil_kWh_per_kg),
      },
      E3: {
        code: 'E3', name: 'Pencegahan pencemaran & emisi', dimension: 'E', applicable: true,
        score: propScore(input.pollutionControlItemsMet, 3),
      },
      E4: {
        code: 'E4', name: 'Kinerja dekarbonisasi LCA (Whole-System GHG)', dimension: 'E', applicable: true,
        score: ratioTarget(input.lcaWholeSystemGhgKgCo2Eq, bm.T_ghg_whole_kg_per_kg),
      },
      S1: {
        code: 'S1', name: 'Perlindungan hak pekerja', dimension: 'S', applicable: true,
        score: input.laborRightsCompliant === null ? null : (input.laborRightsCompliant ? 100 : 0),
      },
      S2: {
        code: 'S2', name: 'Pembayaran upah pekerja', dimension: 'S',
        applicable: !(input.familyOnlyLabor && (input.workersPaidTotal ?? 0) === 0),
        score: input.familyOnlyLabor && (input.workersPaidTotal ?? 0) === 0
          ? null
          : propScore(input.workersPaidOnTime, input.workersPaidTotal),
      },
      S3: {
        code: 'S3', name: 'Keselamatan & kesehatan kerja (K3)', dimension: 'S', applicable: true,
        score: propScore(input.safetySopItemsMet, 3),
      },
      Ec1: {
        code: 'Ec1', name: 'Margin usaha & nilai tambah valorisasi', dimension: 'Ec', applicable: true,
        score: (input.operatingMarginRatio === null || bm.T_margin_ratio === null || bm.T_margin_ratio <= 0)
          ? null
          : Number((100 * Math.max(0, Math.min(1, input.operatingMarginRatio / bm.T_margin_ratio))).toFixed(6)),
      },
      Ec2: {
        code: 'Ec2', name: 'Ketepatan pembayaran pemasok', dimension: 'Ec',
        applicable: input.supplierTransDue !== 0,
        score: input.supplierTransDue === 0 ? null : propScore(input.supplierTransOnTime, input.supplierTransDue),
      },
      Ec3: {
        code: 'Ec3', name: 'Penerimaan mutu produk (SNI/SCAA)', dimension: 'Ec', applicable: true,
        score: propScore(input.kgAcceptedFirstTime, input.kgShippedFirstTime),
      },
      G1: {
        code: 'G1', name: 'Keterlacakan transaksi & poligon EUDR', dimension: 'G', applicable: true,
        score: propScore(input.tracedTransfersComplete, input.totalLotTransfers),
      },
      G2: {
        code: 'G2', name: 'Kelengkapan pencatatan usaha & neraca', dimension: 'G', applicable: true,
        score: propScore(input.businessRecordsComplete, 4),
      },
      G3: {
        code: 'G3', name: 'Tindak lanjut perbaikan audit', dimension: 'G',
        applicable: input.remedialActionsDue !== 0,
        score: input.remedialActionsDue === 0 ? null : propScore(input.remedialActionsDone, input.remedialActionsDue),
      },
    };

    const dimKeys = ['E', 'S', 'Ec', 'G'] as const;
    const dimensions = {
      E: { score: null as number | null, draftScore: null as number | null, valid: false },
      S: { score: null as number | null, draftScore: null as number | null, valid: false },
      Ec: { score: null as number | null, draftScore: null as number | null, valid: false },
      G: { score: null as number | null, draftScore: null as number | null, valid: false },
    };

    let totalApplicable = 0;
    let applicableWithData = 0;
    let allDimsValid = true;
    let allComplete = true;

    for (const dk of dimKeys) {
      const list = Object.values(indicators).filter((ind) => ind.dimension === dk && ind.applicable);
      const scored = list.filter((ind) => ind.score !== null);
      totalApplicable += list.length;
      applicableWithData += scored.length;

      dimensions[dk].valid = list.length >= 2;
      if (!dimensions[dk].valid) allDimsValid = false;

      if (scored.length > 0) {
        dimensions[dk].draftScore = Number((scored.reduce((s, i) => s + (i.score as number), 0) / scored.length).toFixed(6));
      }
      if (dimensions[dk].valid && scored.length === list.length) {
        dimensions[dk].score = Number((list.reduce((s, i) => s + (i.score as number), 0) / list.length).toFixed(6));
      } else {
        allComplete = false;
      }
    }

    const coveragePct = totalApplicable > 0 ? Number(((applicableWithData / totalApplicable) * 100).toFixed(2)) : 0;
    const allDrafts = dimKeys.map((dk) => dimensions[dk].draftScore).filter((v): v is number => v !== null);
    const draftScore = allDrafts.length === 4 ? Number((allDrafts.reduce((a, b) => a + b, 0) / 4).toFixed(6)) : null;
    const rawTotal = (coveragePct === 100 && allDimsValid && allComplete)
      ? Number((dimKeys.reduce((s, dk) => s + (dimensions[dk].score as number), 0) / 4).toFixed(6))
      : null;

    // Safeguard Gate
    const failingIssues: string[] = [];
    let hasUnknown = false;
    if (input.safeguards) {
      for (const [k, st] of Object.entries(input.safeguards)) {
        if (st === 'FAIL') failingIssues.push(k);
        else if (st === 'UNKNOWN') hasUnknown = true;
      }
    }
    const overall: SdiSafeguardStatus = failingIssues.length > 0 ? 'FAIL' : hasUnknown ? 'UNKNOWN' : 'PASS';

    let status: SdiV3Status = 'VERIFIED';
    if (overall === 'FAIL') status = 'BLOCKED';
    else if (overall === 'UNKNOWN' || rawTotal === null) status = 'DRAFT';

    const exposedScore = status === 'DRAFT' ? null : rawTotal;
    const displayScore = exposedScore !== null ? Number(exposedScore.toFixed(2)) : null;

    return {
      formulaVersion: 'CT-SDI-v3.0-LCA-Calibrated',
      lotCode: input.lotCode,
      status,
      totalScore: exposedScore,
      displayScore,
      draftScore,
      coveragePct,
      category: CsdiScoringEngine.classifyTier(exposedScore ?? draftScore ?? 0),
      dimensions,
      indicators,
      safeguardSummary: { overall, failingIssues },
    };
  }

  static classifyTier(score: number): 'Standard' | 'Silver Sustainable' | 'Gold Sustainable' | 'Platinum Sustainable' {
    if (score >= 86) return 'Platinum Sustainable';
    if (score >= 71) return 'Gold Sustainable';
    if (score >= 51) return 'Silver Sustainable';
    return 'Standard';
  }
}
