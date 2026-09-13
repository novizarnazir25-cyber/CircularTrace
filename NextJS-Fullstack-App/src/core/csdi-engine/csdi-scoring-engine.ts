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

export class CsdiScoringEngine {
  /**
   * Calculate Coffee Sustainable Development Index (CSDI) (0 - 100)
   */
  static calculate(input: CsdiCalculationInput, customWeights?: { env?: number; econ?: number; soc?: number }): CsdiResult {
    if (!input.isVerified) {
      throw new Error('Unverified Data Error: CSDI requires verified supply-chain records.');
    }

    const w_env = customWeights?.env ?? 0.40;
    const w_econ = customWeights?.econ ?? 0.30;
    const w_soc = customWeights?.soc ?? 0.30;

    // 1. Environmental Score (Average of 4 indicators)
    const envScore = (
      input.waterFootprintScore * 0.25 +
      input.wasteValorizationRate * 0.35 +
      input.biodiversityAndShadeScore * 0.20 +
      input.renewableEnergyPercent * 0.20
    );

    // 2. Economic Score
    const econPremiumScore = Math.min(100, Math.max(0, input.farmerPricePremiumPercent * 2.5));
    const econByProductScore = input.circularByProductRevenue ? 95 : 50;
    const econScore = (
      econPremiumScore * 0.40 +
      input.specialtyGradeRatio * 0.35 +
      econByProductScore * 0.25
    );

    // 3. Social Score
    const socScore = (
      input.cooperativeInclusionScore * 0.35 +
      input.traceabilityComplianceScore * 0.40 +
      input.fairLaborAndSafetyScore * 0.25
    );

    // Total Normalized Score
    const totalRaw = (envScore * w_env) + (econScore * w_econ) + (socScore * w_soc);
    const totalScore = parseFloat(Math.min(100, Math.max(0, totalRaw)).toFixed(1));

    let category: 'Standard' | 'Silver Sustainable' | 'Gold Sustainable' | 'Platinum Sustainable' = 'Standard';
    if (totalScore >= 86) category = 'Platinum Sustainable';
    else if (totalScore >= 71) category = 'Gold Sustainable';
    else if (totalScore >= 51) category = 'Silver Sustainable';

    return {
      totalScore,
      category,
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
}
