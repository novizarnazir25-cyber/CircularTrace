export interface CciCalculationInput {
  lotCode: string;
  isVerified: boolean;
  // Farmer inputs (0 - 100)
  farmCompostScore?: number; // e.g. 85 (uses organic compost)
  farmShadeCanopyScore?: number; // e.g. 90 (agroforestry multi-strata)
  farmWaterRecycleScore?: number; // e.g. 80 (rainwater collection)
  // Processor inputs
  pulpValorizationRate: number; // e.g. 90.5 (%)
  parchmentValorizationRate: number; // e.g. 100 (%)
  waterEfficiencyLitersPerKg: number; // e.g. 1.2 L/kg
  renewableSolarEnergyPercent: number; // e.g. 85 (%)
  wastewaterTreated: boolean;
}

export interface CciResult {
  totalScore: number;
  category: 'Very Low' | 'Low' | 'Moderate' | 'High' | 'Very High';
  farmerPillarScore: number;
  processorPillarScore: number;
  breakdown: Record<string, { score: number; weight: number; contribution: number }>;
}

export class CciScoringEngine {
  /**
   * Calculate Coffee Circularity Index (0 - 100)
   * Enforces that only VERIFIED data can be scored.
   */
  static calculate(input: CciCalculationInput, customWeights?: Record<string, number>): CciResult {
    if (!input.isVerified) {
      throw new Error('Unverified Data Error: CCI can only be calculated on verified traceability records.');
    }

    // Default Configurable Weights (Total sum = 1.0)
    const weights = {
      farmCompost: customWeights?.farmCompost ?? 0.10,
      farmShade: customWeights?.farmShade ?? 0.15,
      farmWater: customWeights?.farmWater ?? 0.10,
      // Total Farmer Pillar = 0.35 (35%)
      procPulp: customWeights?.procPulp ?? 0.25,
      procParchment: customWeights?.procParchment ?? 0.15,
      procWastewater: customWeights?.procWastewater ?? 0.10,
      procWaterEfficiency: customWeights?.procWaterEfficiency ?? 0.08,
      procRenewableEnergy: customWeights?.procRenewableEnergy ?? 0.07,
      // Total Processor Pillar = 0.65 (65%)
    };

    // Calculate individual scores (0 - 100)
    const s_farmCompost = Math.min(100, Math.max(0, input.farmCompostScore ?? 80));
    const s_farmShade = Math.min(100, Math.max(0, input.farmShadeCanopyScore ?? 85));
    const s_farmWater = Math.min(100, Math.max(0, input.farmWaterRecycleScore ?? 75));

    const s_procPulp = Math.min(100, Math.max(0, input.pulpValorizationRate));
    const s_procParchment = Math.min(100, Math.max(0, input.parchmentValorizationRate));
    const s_procWastewater = input.wastewaterTreated ? 95 : 40;

    // Water efficiency score: < 2 L/kg = 100, > 10 L/kg = 20
    const wEff = input.waterEfficiencyLitersPerKg || 2.0;
    const s_procWaterEff = Math.min(100, Math.max(10, 100 - (wEff - 1) * 10));
    const s_procRenewable = Math.min(100, Math.max(0, input.renewableSolarEnergyPercent));

    // Breakdown
    const breakdown = {
      farmCompost: { score: s_farmCompost, weight: weights.farmCompost, contribution: s_farmCompost * weights.farmCompost },
      farmShade: { score: s_farmShade, weight: weights.farmShade, contribution: s_farmShade * weights.farmShade },
      farmWater: { score: s_farmWater, weight: weights.farmWater, contribution: s_farmWater * weights.farmWater },
      procPulp: { score: s_procPulp, weight: weights.procPulp, contribution: s_procPulp * weights.procPulp },
      procParchment: { score: s_procParchment, weight: weights.procParchment, contribution: s_procParchment * weights.procParchment },
      procWastewater: { score: s_procWastewater, weight: weights.procWastewater, contribution: s_procWastewater * weights.procWastewater },
      procWaterEfficiency: { score: s_procWaterEff, weight: weights.procWaterEfficiency, contribution: s_procWaterEff * weights.procWaterEfficiency },
      procRenewableEnergy: { score: s_procRenewable, weight: weights.procRenewableEnergy, contribution: s_procRenewable * weights.procRenewableEnergy },
    };

    const farmerPillarScore = (breakdown.farmCompost.contribution + breakdown.farmShade.contribution + breakdown.farmWater.contribution) / 0.35;
    const processorPillarScore = (
      breakdown.procPulp.contribution +
      breakdown.procParchment.contribution +
      breakdown.procWastewater.contribution +
      breakdown.procWaterEfficiency.contribution +
      breakdown.procRenewableEnergy.contribution
    ) / 0.65;

    const totalRaw = Object.values(breakdown).reduce((acc, item) => acc + item.contribution, 0);
    const totalScore = parseFloat(Math.min(100, Math.max(0, totalRaw)).toFixed(1));

    let category: 'Very Low' | 'Low' | 'Moderate' | 'High' | 'Very High' = 'Moderate';
    if (totalScore >= 81) category = 'Very High';
    else if (totalScore >= 61) category = 'High';
    else if (totalScore >= 41) category = 'Moderate';
    else if (totalScore >= 21) category = 'Low';
    else category = 'Very Low';

    return {
      totalScore,
      category,
      farmerPillarScore: parseFloat(farmerPillarScore.toFixed(1)),
      processorPillarScore: parseFloat(processorPillarScore.toFixed(1)),
      breakdown,
    };
  }
}
