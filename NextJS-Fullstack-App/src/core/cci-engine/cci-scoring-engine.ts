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

// ============================================================================
// CT-CCI v3.0 (LCA S0-S6 CALIBRATED) TYPES & BENCHMARKS
// ============================================================================
export type CciV3Pathway =
  | 'NADES_EXTRACT_COMPOST' // Tier 1: VF = 1.00 (S5, S6)
  | 'COMPOST_PULP'          // Tier 2: VF = 0.85 (S1, S3)
  | 'CASCARA_TEA'           // Tier 3: VF = 0.75 (S4)
  | 'PARCHMENT_BRIQUETTE'   // Tier 4: VF = 0.50 (S2, S3, S6)
  | 'MATERIAL_BIOLOGICAL'   // Legacy Tier: VF = 1.00
  | 'ENERGY_RECOVERY'       // Legacy Tier: VF = 0.50
  | 'DISPOSAL_OR_UNUSED';   // Tier 5: VF = 0.00 (S0)

export type CciV3Status = 'PUBLISHED' | 'VERIFIED' | 'READY_FOR_REVIEW' | 'DRAFT' | 'BLOCKED';
export type SafeguardCheckStatus = 'PASS' | 'FAIL' | 'UNKNOWN';
export type LcaScenarioCode = 'S0' | 'S1' | 'S2' | 'S3' | 'S4' | 'S5' | 'S6' | 'S6-Opt';

export const VALORIZATION_FACTORS_V3: Record<CciV3Pathway, number> = {
  NADES_EXTRACT_COMPOST: 1.00,
  COMPOST_PULP: 0.85,
  CASCARA_TEA: 0.75,
  PARCHMENT_BRIQUETTE: 0.50,
  MATERIAL_BIOLOGICAL: 1.00,
  ENERGY_RECOVERY: 0.50,
  DISPOSAL_OR_UNUSED: 0.00,
};

export interface LcaBenchmarkProfile {
  code: LcaScenarioCode;
  label: string;
  wholeSystemGhgKgCo2Eq: number;
  allocatedGreenBeanGhgKgCo2Eq: number;
  wholeSystemFossilKgOilEq: number;
  allocatedGreenBeanFossilKgOilEq: number;
  wholeSystemWaterM3WorldEq: number;
  wholeSystemAcidKgSo2Eq: number;
  wholeSystemEutrophKgPEq: number;
  allocationBasis: string;
  climateBreakEvenHeadroomKgCo2Eq: number;
}

export const LCA_BENCHMARKS_S0_S6: Record<LcaScenarioCode, LcaBenchmarkProfile> = {
  S0: {
    code: 'S0', label: 'S0 — Baseline (Unmanaged Disposal)',
    wholeSystemGhgKgCo2Eq: 4.20, allocatedGreenBeanGhgKgCo2Eq: 4.20,
    wholeSystemFossilKgOilEq: 1.32, allocatedGreenBeanFossilKgOilEq: 1.32,
    wholeSystemWaterM3WorldEq: 0.85, wholeSystemAcidKgSo2Eq: 0.0360, wholeSystemEutrophKgPEq: 0.00460,
    allocationBasis: 'Single output (100% GB)', climateBreakEvenHeadroomKgCo2Eq: 0.00,
  },
  S1: {
    code: 'S1', label: 'S1 — Aerobic Pulp Composting',
    wholeSystemGhgKgCo2Eq: 3.55, allocatedGreenBeanGhgKgCo2Eq: 3.55,
    wholeSystemFossilKgOilEq: 1.25, allocatedGreenBeanFossilKgOilEq: 1.25,
    wholeSystemWaterM3WorldEq: 0.91, wholeSystemAcidKgSo2Eq: 0.0310, wholeSystemEutrophKgPEq: 0.00510,
    allocationBasis: 'Closed-loop internal recycling', climateBreakEvenHeadroomKgCo2Eq: 0.65,
  },
  S2: {
    code: 'S2', label: 'S2 — Parchment Briquetting',
    wholeSystemGhgKgCo2Eq: 3.45, allocatedGreenBeanGhgKgCo2Eq: 3.45,
    wholeSystemFossilKgOilEq: 0.94, allocatedGreenBeanFossilKgOilEq: 0.94,
    wholeSystemWaterM3WorldEq: 0.86, wholeSystemAcidKgSo2Eq: 0.0390, wholeSystemEutrophKgPEq: 0.00460,
    allocationBasis: 'Closed-loop internal recycling', climateBreakEvenHeadroomKgCo2Eq: 0.75,
  },
  S3: {
    code: 'S3', label: 'S3 — Integrated Compost + Briquettes',
    wholeSystemGhgKgCo2Eq: 2.88, allocatedGreenBeanGhgKgCo2Eq: 2.88,
    wholeSystemFossilKgOilEq: 0.82, allocatedGreenBeanFossilKgOilEq: 0.82,
    wholeSystemWaterM3WorldEq: 0.92, wholeSystemAcidKgSo2Eq: 0.0340, wholeSystemEutrophKgPEq: 0.00500,
    allocationBasis: 'Closed-loop internal recycling', climateBreakEvenHeadroomKgCo2Eq: 1.32,
  },
  S4: {
    code: 'S4', label: 'S4 — Cascara Tea Upcycling',
    wholeSystemGhgKgCo2Eq: 4.32, allocatedGreenBeanGhgKgCo2Eq: 3.878,
    wholeSystemFossilKgOilEq: 1.41, allocatedGreenBeanFossilKgOilEq: 1.190,
    wholeSystemWaterM3WorldEq: 1.18, wholeSystemAcidKgSo2Eq: 0.0370, wholeSystemEutrophKgPEq: 0.00480,
    allocationBasis: 'ISO 14044 Economic Allocation (90.0% GB : 10.0% Tea)', climateBreakEvenHeadroomKgCo2Eq: -0.12,
  },
  S5: {
    code: 'S5', label: 'S5 — Cascara NADES Extraction + Residue Compost',
    wholeSystemGhgKgCo2Eq: 4.15, allocatedGreenBeanGhgKgCo2Eq: 3.773,
    wholeSystemFossilKgOilEq: 1.35, allocatedGreenBeanFossilKgOilEq: 1.173,
    wholeSystemWaterM3WorldEq: 1.05, wholeSystemAcidKgSo2Eq: 0.0355, wholeSystemEutrophKgPEq: 0.00475,
    allocationBasis: 'ISO 14044 Economic Allocation (90.91% GB : 9.09% Extract)', climateBreakEvenHeadroomKgCo2Eq: 0.05,
  },
  S6: {
    code: 'S6', label: 'S6 — Full Cascading Biorefinery (NADES + Compost + Briquettes)',
    wholeSystemGhgKgCo2Eq: 3.40, allocatedGreenBeanGhgKgCo2Eq: 3.023,
    wholeSystemFossilKgOilEq: 0.97, allocatedGreenBeanFossilKgOilEq: 0.793,
    wholeSystemWaterM3WorldEq: 1.06, wholeSystemAcidKgSo2Eq: 0.0385, wholeSystemEutrophKgPEq: 0.00475,
    allocationBasis: 'ISO 14044 Economic Allocation (90.91% B + G_briq : 9.09% Extract)', climateBreakEvenHeadroomKgCo2Eq: 0.80,
  },
  'S6-Opt': {
    code: 'S6-Opt', label: 'S6-Opt — Optimized Cascading Biorefinery (+ Water Reuse & Energy Integration)',
    wholeSystemGhgKgCo2Eq: 3.15, allocatedGreenBeanGhgKgCo2Eq: 2.780,
    wholeSystemFossilKgOilEq: 0.85, allocatedGreenBeanFossilKgOilEq: 0.680,
    wholeSystemWaterM3WorldEq: 0.88, wholeSystemAcidKgSo2Eq: 0.0345, wholeSystemEutrophKgPEq: 0.00450,
    allocationBasis: 'ISO 14044 Economic Allocation (90.91% B + G_briq : 9.09% Extract)', climateBreakEvenHeadroomKgCo2Eq: 1.05,
  },
};

export interface CciV3ByproductFlow {
  wasteType: string;
  generatedDryKg: number;
  utilizedDryKg: number;
  addedSolventKg?: number; // Automatically deducted so NADES/water never inflates BVC
  pathway: CciV3Pathway;
  hasVerifiedEvidence: boolean; // Requires actual_use_date + BAST / evidence hash
}

export interface CciV3SupportMaterial {
  materialType: string;
  totalKg: number;
  circularKg: number;
}

export interface CciV3Input {
  lotCode: string;
  isVerified: boolean;
  isMassBalanced?: boolean;
  supportMaterials: CciV3SupportMaterial[];
  byproductFlows: CciV3ByproductFlow[];
  waterNewLiters: number | null;
  waterReusedLiters: number | null;
  wastewaterTreated: boolean;
  energyTotalKwhEq: number | null;
  energyRenewableRecoveredKwhEq: number | null;
  hasFlueGasScrubber?: boolean;
  safeguards?: {
    FORCED_LABOR: SafeguardCheckStatus;
    CHILD_LABOR: SafeguardCheckStatus;
    DEFORESTATION: SafeguardCheckStatus;
    BANNED_PESTICIDES: SafeguardCheckStatus;
    SEVERE_POLLUTION: SafeguardCheckStatus;
  };
}

export interface CciV3Result {
  formulaVersion: 'CT-CCI-v3.0-LCA-Calibrated';
  lotCode: string;
  status: CciV3Status;
  totalScore: number | null; // Null when DRAFT
  displayScore: number | null;
  draftScore: number | null;
  equalWeightSensitivityScore: number | null;
  category: 'Very Low' | 'Low' | 'Moderate' | 'High' | 'Very High';
  components: {
    CMI: { value: number | null; applicable: boolean; effectiveWeight: number; contribution: number };
    BVC: { value: number | null; potentialValue: number | null; applicable: boolean; effectiveWeight: number; contribution: number };
    WC: { value: number | null; applicable: boolean; effectiveWeight: number; contribution: number };
    RE: { value: number | null; applicable: boolean; effectiveWeight: number; contribution: number };
  };
  lcaCoupling: {
    detectedScenario: LcaScenarioCode;
    profile: LcaBenchmarkProfile;
    tradeOffWarnings: Array<{ code: string; severity: 'HIGH' | 'MEDIUM' | 'LOW'; message: string }>;
  };
  safeguardSummary: {
    overall: SafeguardCheckStatus;
    failingIssues: string[];
  };
}

export class CciScoringEngine {
  /**
   * Legacy v1.0 Calculation (preserved for full backward compatibility)
   * Calculate Coffee Circularity Index (0 - 100)
   * Enforces that only VERIFIED data can be scored.
   */
  static calculate(input: CciCalculationInput, customWeights?: Record<string, number>): CciResult {
    if (!input.isVerified) {
      throw new Error('Unverified Data Error: CCI can only be calculated on verified traceability records.');
    }

    const weights = {
      farmCompost: customWeights?.farmCompost ?? 0.10,
      farmShade: customWeights?.farmShade ?? 0.15,
      farmWater: customWeights?.farmWater ?? 0.10,
      procPulp: customWeights?.procPulp ?? 0.25,
      procParchment: customWeights?.procParchment ?? 0.15,
      procWastewater: customWeights?.procWastewater ?? 0.10,
      procWaterEfficiency: customWeights?.procWaterEfficiency ?? 0.08,
      procRenewableEnergy: customWeights?.procRenewableEnergy ?? 0.07,
    };

    const s_farmCompost = Math.min(100, Math.max(0, input.farmCompostScore ?? 80));
    const s_farmShade = Math.min(100, Math.max(0, input.farmShadeCanopyScore ?? 85));
    const s_farmWater = Math.min(100, Math.max(0, input.farmWaterRecycleScore ?? 75));

    const s_procPulp = Math.min(100, Math.max(0, input.pulpValorizationRate));
    const s_procParchment = Math.min(100, Math.max(0, input.parchmentValorizationRate));
    const s_procWastewater = input.wastewaterTreated ? 95 : 40;

    const wEff = input.waterEfficiencyLitersPerKg || 2.0;
    const s_procWaterEff = Math.min(100, Math.max(10, 100 - (wEff - 1) * 10));
    const s_procRenewable = Math.min(100, Math.max(0, input.renewableSolarEnergyPercent));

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

    return {
      totalScore,
      category: CciScoringEngine.classifyScore(totalScore),
      farmerPillarScore: parseFloat(farmerPillarScore.toFixed(1)),
      processorPillarScore: parseFloat(processorPillarScore.toFixed(1)),
      breakdown,
    };
  }

  /**
   * CT-CCI v3.0 (LCA S0-S6 Calibrated) Calculation Engine
   * Formula: CT-CCI = 100 * [0.20*CMI + 0.45*BVC + 0.20*WC + 0.15*RE]
   */
  static calculateV3(input: CciV3Input): CciV3Result {
    if (!input.isVerified) {
      throw new Error('Unverified Data Error: CT-CCI v3.0 requires verified lot records.');
    }
    if (input.isMassBalanced === false) {
      throw new Error('Mass Balance Error: MaterialBalance.isBalanced must be true before scoring.');
    }

    const baseWeights = { CMI: 0.20, BVC: 0.45, WC: 0.20, RE: 0.15 };

    // 1. CMI (Circular Material Input)
    let totalSupport = 0;
    let circularSupport = 0;
    for (const m of input.supportMaterials) {
      if (m.circularKg > m.totalKg + 1e-9) {
        throw new Error(`Invalid CMI proportion for ${m.materialType}: circularKg exceeds totalKg.`);
      }
      totalSupport += m.totalKg;
      circularSupport += m.circularKg;
    }
    const cmiApplicable = totalSupport > 0;
    const cmiVal = cmiApplicable ? circularSupport / totalSupport : null;

    // 2. BVC (By-product Valorization Circularity with solvent deduction & mass cap)
    let totalGenDry = 0;
    let verifiedNum = 0;
    let potentialNum = 0;
    const activeVerifiedPathways = new Set<CciV3Pathway>();

    for (const f of input.byproductFlows) {
      const netUtilized = Math.max(0, f.utilizedDryKg - (f.addedSolventKg || 0));
      if (netUtilized > f.generatedDryKg + 1e-6) {
        throw new Error(
          `Mass Cap Violation (${f.wasteType}): net utilized dry mass (${netUtilized.toFixed(3)} kg) exceeds generated (${f.generatedDryKg.toFixed(3)} kg).`
        );
      }
      totalGenDry += f.generatedDryKg;
      const vf = VALORIZATION_FACTORS_V3[f.pathway] ?? 0;
      potentialNum += netUtilized * vf;
      if (f.hasVerifiedEvidence && netUtilized > 0) {
        verifiedNum += netUtilized * vf;
        activeVerifiedPathways.add(f.pathway);
      }
    }
    const bvcApplicable = totalGenDry > 0;
    const bvcVal = bvcApplicable ? verifiedNum / totalGenDry : null;
    const bvcPotential = bvcApplicable ? potentialNum / totalGenDry : null;

    // 3. WC (Water Circularity — gated on wastewater treatment compliance)
    let wcApplicable = true;
    let wcVal: number | null = null;
    if (input.waterNewLiters === null || input.waterReusedLiters === null) {
      wcVal = null;
    } else if (input.waterNewLiters + input.waterReusedLiters === 0) {
      wcApplicable = false;
      wcVal = null;
    } else {
      wcVal = input.wastewaterTreated
        ? input.waterReusedLiters / (input.waterNewLiters + input.waterReusedLiters)
        : 0;
    }

    // 4. RE (Renewable & Recovered Energy — never assumes zero when missing)
    let reApplicable = true;
    let reVal: number | null = null;
    if (input.energyTotalKwhEq === null) {
      reVal = null;
    } else if (input.energyTotalKwhEq === 0) {
      reApplicable = false;
      reVal = null;
    } else {
      const ren = input.energyRenewableRecoveredKwhEq ?? 0;
      if (ren > input.energyTotalKwhEq + 1e-6) {
        throw new Error('Invalid RE proportion: renewable/recovered energy exceeds total energy.');
      }
      reVal = ren / input.energyTotalKwhEq;
    }

    // 5. Dynamic Weight Re-normalization for NOT_APPLICABLE components
    const appMap = { CMI: cmiApplicable, BVC: bvcApplicable, WC: wcApplicable, RE: reApplicable };
    const valMap = { CMI: cmiVal, BVC: bvcVal, WC: wcVal, RE: reVal };
    const sumAppBase = (['CMI', 'BVC', 'WC', 'RE'] as const).reduce(
      (s, k) => s + (appMap[k] ? baseWeights[k] : 0),
      0
    );
    const effWeights = {
      CMI: appMap.CMI && sumAppBase > 0 ? baseWeights.CMI / sumAppBase : 0,
      BVC: appMap.BVC && sumAppBase > 0 ? baseWeights.BVC / sumAppBase : 0,
      WC: appMap.WC && sumAppBase > 0 ? baseWeights.WC / sumAppBase : 0,
      RE: appMap.RE && sumAppBase > 0 ? baseWeights.RE / sumAppBase : 0,
    };

    const isComplete = (['CMI', 'BVC', 'WC', 'RE'] as const).every(
      (k) => !appMap[k] || valMap[k] !== null
    );

    let draftNum = 0;
    let draftWeightSum = 0;
    let finalNum = 0;
    for (const k of ['CMI', 'BVC', 'WC', 'RE'] as const) {
      if (appMap[k] && valMap[k] !== null) {
        draftNum += (valMap[k] as number) * baseWeights[k];
        draftWeightSum += baseWeights[k];
        finalNum += (valMap[k] as number) * effWeights[k];
      }
    }
    const draftScore = draftWeightSum > 0 ? Number(((draftNum / draftWeightSum) * 100).toFixed(6)) : null;
    const rawTotal = isComplete ? Number((finalNum * 100).toFixed(6)) : null;

    // Equal-weight sensitivity (OECD/JRC)
    const appScored = (['CMI', 'BVC', 'WC', 'RE'] as const).filter((k) => appMap[k] && valMap[k] !== null);
    const equalWeightSensitivityScore =
      isComplete && appScored.length > 0
        ? Number(((appScored.reduce((s, k) => s + (valMap[k] as number), 0) / appScored.length) * 100).toFixed(2))
        : null;

    // 6. Non-Compensable Safeguards Gate
    const failingIssues: string[] = [];
    let hasUnknown = false;
    if (input.safeguards) {
      for (const [issue, st] of Object.entries(input.safeguards)) {
        if (st === 'FAIL') failingIssues.push(issue);
        else if (st === 'UNKNOWN') hasUnknown = true;
      }
    }
    const overallSafeguard: SafeguardCheckStatus =
      failingIssues.length > 0 ? 'FAIL' : hasUnknown ? 'UNKNOWN' : 'PASS';

    let status: CciV3Status = 'VERIFIED';
    if (overallSafeguard === 'FAIL') status = 'BLOCKED';
    else if (overallSafeguard === 'UNKNOWN' || !isComplete) status = 'DRAFT';

    const exposedScore = status === 'DRAFT' ? null : rawTotal;
    const displayScore = exposedScore !== null ? Number(exposedScore.toFixed(2)) : null;

    // 7. LCA S0-S6 Coupling & Trade-off Warnings
    const hasNades = activeVerifiedPathways.has('NADES_EXTRACT_COMPOST');
    const hasCompost = activeVerifiedPathways.has('COMPOST_PULP');
    const hasTea = activeVerifiedPathways.has('CASCARA_TEA');
    const hasBriq = activeVerifiedPathways.has('PARCHMENT_BRIQUETTE') || activeVerifiedPathways.has('ENERGY_RECOVERY');

    let scenarioCode: LcaScenarioCode = 'S0';
    if (hasNades && hasBriq) {
      scenarioCode = (wcVal ?? 0) >= 0.30 && (reVal ?? 0) >= 0.55 ? 'S6-Opt' : 'S6';
    } else if (hasNades) scenarioCode = 'S5';
    else if (hasTea) scenarioCode = 'S4';
    else if (hasCompost && hasBriq) scenarioCode = 'S3';
    else if (hasBriq) scenarioCode = 'S2';
    else if (hasCompost) scenarioCode = 'S1';

    const tradeOffWarnings: Array<{ code: string; severity: 'HIGH' | 'MEDIUM' | 'LOW'; message: string }> = [];
    if (scenarioCode === 'S4') {
      tradeOffWarnings.push({
        code: 'BURDEN_SHIFTING_ALERT', severity: 'HIGH',
        message: 'Whole-system GHG (+2.9%) and water (+38.8%) exceed S0; green-bean savings stem from 90:10 economic allocation.',
      });
    }
    if (scenarioCode === 'S5') {
      tradeOffWarnings.push({
        code: 'FRAGILE_CLIMATE_MARGIN', severity: 'MEDIUM',
        message: 'Whole-system GHG headroom is only 0.05 kg CO2-eq/FU; add parchment briquetting (S6) for 16x robustness.',
      });
    }
    if ((hasNades || hasTea) && (wcVal === null || wcVal < 0.15)) {
      tradeOffWarnings.push({
        code: 'WATER_RECIRCULATION_RECOMMENDED', severity: 'MEDIUM',
        message: 'WC < 15% on cascara/NADES pathway; recirculate vacuum condensate and wash water to mitigate water footprint.',
      });
    }
    if (hasBriq && !input.hasFlueGasScrubber) {
      tradeOffWarnings.push({
        code: 'FLUE_GAS_CONTROL_RECOMMENDED', severity: 'LOW',
        message: 'Parchment briquette firing increases terrestrial acidification (+6.9% to +8.3%); verify controlled-air furnace/scrubber.',
      });
    }

    return {
      formulaVersion: 'CT-CCI-v3.0-LCA-Calibrated',
      lotCode: input.lotCode,
      status,
      totalScore: exposedScore,
      displayScore,
      draftScore,
      equalWeightSensitivityScore,
      category: CciScoringEngine.classifyScore(exposedScore ?? draftScore ?? 0),
      components: {
        CMI: { value: cmiVal, applicable: cmiApplicable, effectiveWeight: effWeights.CMI, contribution: (cmiVal ?? 0) * effWeights.CMI * 100 },
        BVC: { value: bvcVal, potentialValue: bvcPotential, applicable: bvcApplicable, effectiveWeight: effWeights.BVC, contribution: (bvcVal ?? 0) * effWeights.BVC * 100 },
        WC: { value: wcVal, applicable: wcApplicable, effectiveWeight: effWeights.WC, contribution: (wcVal ?? 0) * effWeights.WC * 100 },
        RE: { value: reVal, applicable: reApplicable, effectiveWeight: effWeights.RE, contribution: (reVal ?? 0) * effWeights.RE * 100 },
      },
      lcaCoupling: {
        detectedScenario: scenarioCode,
        profile: LCA_BENCHMARKS_S0_S6[scenarioCode],
        tradeOffWarnings,
      },
      safeguardSummary: {
        overall: overallSafeguard,
        failingIssues,
      },
    };
  }

  static classifyScore(score: number): 'Very Low' | 'Low' | 'Moderate' | 'High' | 'Very High' {
    if (score >= 81) return 'Very High';
    if (score >= 61) return 'High';
    if (score >= 41) return 'Moderate';
    if (score >= 21) return 'Low';
    return 'Very Low';
  }
}
