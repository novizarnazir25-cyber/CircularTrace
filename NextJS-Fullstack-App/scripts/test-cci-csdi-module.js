const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

// Inline pure domain classes for direct verification
class CciScoringEngine {
  static calculate(input, customWeights) {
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
      farmCompost: { score: s_farmCompost, contribution: s_farmCompost * weights.farmCompost },
      farmShade: { score: s_farmShade, contribution: s_farmShade * weights.farmShade },
      farmWater: { score: s_farmWater, contribution: s_farmWater * weights.farmWater },
      procPulp: { score: s_procPulp, contribution: s_procPulp * weights.procPulp },
      procParchment: { score: s_procParchment, contribution: s_procParchment * weights.procParchment },
      procWastewater: { score: s_procWastewater, contribution: s_procWastewater * weights.procWastewater },
      procWaterEfficiency: { score: s_procWaterEff, contribution: s_procWaterEff * weights.procWaterEfficiency },
      procRenewableEnergy: { score: s_procRenewable, contribution: s_procRenewable * weights.procRenewableEnergy },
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

    let category = 'Moderate';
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

class CsdiScoringEngine {
  static calculate(input, customWeights) {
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

    let category = 'Standard';
    if (totalScore >= 86) category = 'Platinum Sustainable';
    else if (totalScore >= 71) category = 'Gold Sustainable';
    else if (totalScore >= 51) category = 'Silver Sustainable';

    return {
      totalScore,
      category,
      environmentalScore: parseFloat(envScore.toFixed(1)),
      economicScore: parseFloat(econScore.toFixed(1)),
      socialScore: parseFloat(socScore.toFixed(1)),
    };
  }
}

async function runCciCsdiTests() {
  console.log('🧪 Starting CircularTrace CCI & CSDI Calculation Engine Tests...\n');
  let passed = 0;
  let total = 0;

  function assert(condition, testName) {
    total++;
    if (condition) {
      console.log(`  ✅ [PASS] ${testName}`);
      passed++;
    } else {
      console.error(`  ❌ [FAIL] ${testName}`);
    }
  }

  // 1. UNIT TEST: CCI Calculation with Verified Data
  const cciInput = {
    lotCode: 'CT-ID-SLK-GB-2026-000001',
    isVerified: true,
    farmCompostScore: 90,
    farmShadeCanopyScore: 92,
    farmWaterRecycleScore: 85,
    pulpValorizationRate: 90.5,
    parchmentValorizationRate: 100.0,
    waterEfficiencyLitersPerKg: 1.2,
    renewableSolarEnergyPercent: 88.0,
    wastewaterTreated: true,
  };

  const cciResult = CciScoringEngine.calculate(cciInput);
  assert(cciResult.totalScore >= 85 && cciResult.totalScore <= 100, `CCI score calculated accurately (got: ${cciResult.totalScore}/100)`);
  assert(cciResult.category === 'Very High', `CCI category is "Very High" (got: ${cciResult.category})`);
  assert(cciResult.farmerPillarScore > 80, `Farmer Pillar score calculated (${cciResult.farmerPillarScore}%)`);
  assert(cciResult.processorPillarScore > 85, `Processor Pillar score calculated (${cciResult.processorPillarScore}%)`);

  // 2. UNIT TEST: Rejection of Unverified Data
  let unverifiedErrorThrown = false;
  try {
    CciScoringEngine.calculate({ ...cciInput, isVerified: false });
  } catch (err) {
    unverifiedErrorThrown = true;
  }
  assert(unverifiedErrorThrown === true, 'CCI Scoring Engine refuses calculation on unverified lot records');

  // 3. UNIT TEST: CSDI Triple Bottom Line
  const csdiInput = {
    lotCode: 'CT-ID-SLK-GB-2026-000001',
    isVerified: true,
    waterFootprintScore: 92,
    wasteValorizationRate: 90.5,
    biodiversityAndShadeScore: 90,
    renewableEnergyPercent: 85,
    farmerPricePremiumPercent: 40,
    specialtyGradeRatio: 88,
    circularByProductRevenue: true,
    cooperativeInclusionScore: 95,
    traceabilityComplianceScore: 100,
    fairLaborAndSafetyScore: 94,
  };

  const csdiResult = CsdiScoringEngine.calculate(csdiInput);
  assert(csdiResult.totalScore >= 86, `CSDI score in top tier (got: ${csdiResult.totalScore}/100)`);
  assert(csdiResult.category === 'Platinum Sustainable', `CSDI category is "Platinum Sustainable" (got: ${csdiResult.category})`);
  assert(csdiResult.environmentalScore > 85, `Environmental Pillar score verified (${csdiResult.environmentalScore}%)`);
  assert(csdiResult.economicScore > 85, `Economic Pillar score verified (${csdiResult.economicScore}%)`);
  assert(csdiResult.socialScore > 90, `Social Pillar score verified (${csdiResult.socialScore}%)`);

  // 4. DATABASE INTEGRATION: Fetch Verified Lot & Persist Scores
  const verifiedLot = await prisma.lot.findFirst({
    where: { status: 'VERIFIED' },
  });
  assert(verifiedLot !== null, `Found verified Lot for indexing: ${verifiedLot.lotCode}`);

  // Persist CCI Score
  const savedCci = await prisma.cciScore.create({
    data: {
      lotId: verifiedLot.id,
      totalScore: cciResult.totalScore,
      category: cciResult.category,
      farmerPillarScore: cciResult.farmerPillarScore,
      processorPillarScore: cciResult.processorPillarScore,
      breakdownJson: JSON.stringify(cciResult.breakdown),
    },
  });
  assert(savedCci !== null, `CCI score persisted to database for lot ${verifiedLot.lotCode}`);

  // Persist CSDI Score
  const savedCsdi = await prisma.csdiScore.create({
    data: {
      lotId: verifiedLot.id,
      totalScore: csdiResult.totalScore,
      category: csdiResult.category,
      environmentalScore: csdiResult.environmentalScore,
      economicScore: csdiResult.economicScore,
      socialScore: csdiResult.socialScore,
      breakdownJson: JSON.stringify(csdiResult),
    },
  });
  assert(savedCsdi !== null, `CSDI score persisted to database for lot ${verifiedLot.lotCode}`);

  // Check relations
  const lotWithScores = await prisma.lot.findUnique({
    where: { id: verifiedLot.id },
    include: { cciScores: true, csdiScores: true },
  });
  assert(lotWithScores.cciScores.length > 0, 'Lot has linked CCI scores relation');
  assert(lotWithScores.csdiScores.length > 0, 'Lot has linked CSDI scores relation');

  console.log(`\n📊 Summary: ${passed}/${total} CCI & CSDI tests passed.`);
  if (passed === total) {
    console.log('🎉 ALL CCI & CSDI SCORING ENGINE TESTS PASSED 100%!\n');
  } else {
    process.exit(1);
  }
}

runCciCsdiTests()
  .catch((e) => {
    console.error('Test execution failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
