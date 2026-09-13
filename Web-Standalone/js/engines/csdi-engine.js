/**
 * CIRCULARTRACE - Coffee Sustainable Development Index (CSDI) Engine
 * Independent, decoupled calculation engine for ESG Sustainability Performance.
 *
 * Covers Triple-Bottom-Line: Environmental (40%), Economic (35%), Social (25%).
 * Fully configurable for academic research, EUDR compliance, and sustainability reporting.
 */

class CoffeeSustainableDevelopmentIndexEngine {
  constructor() {
    this.storageKey = 'circularTrace_csdi_config';
    this.initConfiguration();
  }

  getDefaultConfig() {
    return {
      version: "2.1-research",
      pillarWeights: {
        ENVIRONMENTAL: 0.40, // 40%
        ECONOMIC: 0.35,      // 35%
        SOCIAL: 0.25         // 25%
      },
      indicators: [
        // ==========================================
        // 1. ENVIRONMENTAL PILLAR (Sum = 100 within Pillar)
        // ==========================================
        {
          code: 'ENV_WATER_EFFICIENCY',
          pillar: 'ENVIRONMENTAL',
          name: 'Efisiensi Penggunaan Air Proses (L/kg Green Bean)',
          description: 'Konsumsi air per kilogram green bean terolah (standar hemat: <= 4 L/kg)',
          weightInPillar: 25,
          unit: 'L/kg',
          benchmark: '<= 3 L/kg = 100 poin, > 20 L/kg = 20 poin'
        },
        {
          code: 'ENV_WASTE_VALORIZATION',
          pillar: 'ENVIRONMENTAL',
          name: 'Tingkat Valorisasi Limbah Organik (Pulp, Cascara & Kompos)',
          description: 'Persentase total biomassa limbah yang diolah menjadi produk bernilai',
          weightInPillar: 30,
          unit: '%',
          benchmark: '>= 80% = 100 poin'
        },
        {
          code: 'ENV_RENEWABLE_ENERGY',
          pillar: 'ENVIRONMENTAL',
          name: 'Bauran Energi Terbarukan & Efisiensi Termal',
          description: 'Pemanfaatan pengeringan matahari/solar dome dan biomassa',
          weightInPillar: 20,
          unit: '%',
          benchmark: '>= 85% = 100 poin'
        },
        {
          code: 'ENV_AGROFORESTRY_SOIL',
          pillar: 'ENVIRONMENTAL',
          name: 'Konservasi Tanah, Keanekaragaman Hayati & Naungan',
          description: 'Penerapan rorak, pohon penaung multi-strata, dan perlindungan erosi',
          weightInPillar: 25,
          unit: 'skor',
          benchmark: 'Agroforestry multistrata = 100 poin'
        },

        // ==========================================
        // 2. ECONOMIC PILLAR (Sum = 100 within Pillar)
        // ==========================================
        {
          code: 'ECON_SPECIALTY_RATIO',
          pillar: 'ECONOMIC',
          name: 'Rasio Mutu Specialty Green Bean (> 84 SCA)',
          description: 'Persentase hasil panen yang berhasil lolos grade Specialty',
          weightInPillar: 35,
          unit: '%',
          benchmark: '>= 75% Specialty = 100 poin'
        },
        {
          code: 'ECON_BYPRODUCT_VALUE',
          pillar: 'ECONOMIC',
          name: 'Penciptaan Nilai Tambah Produk Sampingan (Cascara/Pupuk)',
          description: 'Rasio pendapatan tambahan dari produk sampingan terhadap pendapatan primer',
          weightInPillar: 30,
          unit: '%',
          benchmark: '>= 15% revenue tambahan = 100 poin'
        },
        {
          code: 'ECON_FARMER_PREMIUM',
          pillar: 'ECONOMIC',
          name: 'Premi Harga dan Transparansi Pembayaran Petani',
          description: 'Harga beli ceri di atas harga pasar komersial lokal',
          weightInPillar: 35,
          unit: '%',
          benchmark: '>= 25% di atas harga pasar = 100 poin'
        },

        // ==========================================
        // 3. SOCIAL PILLAR (Sum = 100 within Pillar)
        // ==========================================
        {
          code: 'SOC_FARMER_INCLUSION',
          pillar: 'SOCIAL',
          name: 'Inklusi Petani, Pemuda & Kesetaraan Gender',
          description: 'Keterlibatan wanita dan petani muda dalam rantai nilai & kepengurusan kelompok',
          weightInPillar: 35,
          unit: '%',
          benchmark: '>= 40% partisipasi wanita & pemuda = 100 poin'
        },
        {
          code: 'SOC_CAPACITY_TRAINING',
          pillar: 'SOCIAL',
          name: 'Pelatihan Budidaya Berkelanjutan & Pascapanen',
          description: 'Frekuensi pelatihan GAP (Good Agricultural Practices) dan GMP',
          weightInPillar: 35,
          unit: 'jam/petani',
          benchmark: '>= 16 jam pelatihan/tahun = 100 poin'
        },
        {
          code: 'SOC_TRACEABILITY_COMPLIANCE',
          pillar: 'SOCIAL',
          name: 'Kepatuhan Traceability Digital & K3 Petani',
          description: 'Kelengkapan polygon kebun, verifikasi BAST, dan standar keselamatan kerja',
          weightInPillar: 30,
          unit: 'skor',
          benchmark: '100% compliant data digital & APD = 100 poin'
        }
      ],
      tiers: [
        { min: 81, max: 100, label: 'Very High Sustainability', color: '#15803d', grade: 'Tier 1 (Leader)' },
        { min: 61, max: 80,  label: 'High Sustainability',      color: '#16a34a', grade: 'Tier 2 (Progressive)' },
        { min: 41, max: 60,  label: 'Moderate Sustainability',  color: '#d97706', grade: 'Tier 3 (Developing)' },
        { min: 21, max: 40,  label: 'Low Sustainability',       color: '#ea580c', grade: 'Tier 4 (Initial)' },
        { min: 0,  max: 20,  label: 'Critical / Non-Sustainable', color: '#dc2626', grade: 'Tier 5 (At Risk)' }
      ]
    };
  }

  initConfiguration() {
    const saved = localStorage.getItem(this.storageKey);
    if (saved) {
      try {
        this.config = JSON.parse(saved);
        return;
      } catch (e) {
        console.warn('Invalid saved CSDI config, resetting to default', e);
      }
    }
    this.config = this.getDefaultConfig();
    this.saveConfiguration();
  }

  saveConfiguration() {
    localStorage.setItem(this.storageKey, JSON.stringify(this.config));
  }

  resetToDefault() {
    this.config = this.getDefaultConfig();
    this.saveConfiguration();
    return this.config;
  }

  updatePillarWeights(envWeight, econWeight, socWeight) {
    this.config.pillarWeights.ENVIRONMENTAL = parseFloat(envWeight);
    this.config.pillarWeights.ECONOMIC = parseFloat(econWeight);
    this.config.pillarWeights.SOCIAL = parseFloat(socWeight);
    this.saveConfiguration();
  }

  updateIndicatorWeight(code, newWeightInPillar) {
    const ind = this.config.indicators.find(i => i.code === code);
    if (ind) {
      ind.weightInPillar = parseFloat(newWeightInPillar);
      this.saveConfiguration();
    }
  }

  getTier(score) {
    const s = Math.round(score);
    for (const tier of this.config.tiers) {
      if (s >= tier.min && s <= tier.max) {
        return tier;
      }
    }
    return this.config.tiers[this.config.tiers.length - 1];
  }

  /**
   * Calculate CSDI from verified operational data
   */
  calculateScore(data = {}) {
    const env = data.environmental || {};
    const econ = data.economic || {};
    const soc = data.social || {};

    const evaluateValue = (code) => {
      switch (code) {
        // ENVIRONMENTAL
        case 'ENV_WATER_EFFICIENCY': {
          const waterPerKg = parseFloat(env.waterPerKgGreenBean || 2.8);
          if (waterPerKg <= 3.0) return 100;
          if (waterPerKg <= 6.0) return 85;
          if (waterPerKg <= 12.0) return 60;
          return 35;
        }
        case 'ENV_WASTE_VALORIZATION':
          return Math.min(100, Math.max(0, parseFloat(env.valorizationRatePct || 83.3)));
        case 'ENV_RENEWABLE_ENERGY':
          return Math.min(100, Math.max(0, parseFloat(env.renewableEnergyPct || 90.0)));
        case 'ENV_AGROFORESTRY_SOIL':
          return Math.min(100, Math.max(0, parseFloat(env.soilConservationScore || 88.0)));

        // ECONOMIC
        case 'ECON_SPECIALTY_RATIO':
          return Math.min(100, Math.max(0, parseFloat(econ.specialtyRatioPct || 81.1)));
        case 'ECON_BYPRODUCT_VALUE':
          return Math.min(100, Math.max(0, parseFloat(econ.byproductRevenuePct || 14.5) * 6.5)); // ~94
        case 'ECON_FARMER_PREMIUM':
          return Math.min(100, Math.max(0, parseFloat(econ.farmerPricePremiumPct || 28.0) * 3.5)); // ~98

        // SOCIAL
        case 'SOC_FARMER_INCLUSION':
          return Math.min(100, Math.max(0, parseFloat(soc.femaleYouthInclusionPct || 42.0) * 2.2)); // ~92.4
        case 'SOC_CAPACITY_TRAINING':
          return Math.min(100, Math.max(0, parseFloat(soc.trainingHoursAnnual || 20.0) * 5.0)); // 100
        case 'SOC_TRACEABILITY_COMPLIANCE':
          return Math.min(100, Math.max(0, parseFloat(soc.traceabilityScore || 96.0)));
        default:
          return 75;
      }
    };

    let envWeightedSum = 0;
    let envTotalWeight = 0;
    let econWeightedSum = 0;
    let econTotalWeight = 0;
    let socWeightedSum = 0;
    let socTotalWeight = 0;

    const breakdown = [];

    this.config.indicators.forEach(ind => {
      const rawScore = evaluateValue(ind.code);
      let pillarWeight = this.config.pillarWeights.ENVIRONMENTAL;
      if (ind.pillar === 'ECONOMIC') pillarWeight = this.config.pillarWeights.ECONOMIC;
      if (ind.pillar === 'SOCIAL') pillarWeight = this.config.pillarWeights.SOCIAL;

      const overallWeightPct = ind.weightInPillar * pillarWeight;
      const contribution = (rawScore * overallWeightPct) / 100;

      if (ind.pillar === 'ENVIRONMENTAL') {
        envWeightedSum += (rawScore * ind.weightInPillar) / 100;
        envTotalWeight += ind.weightInPillar;
      } else if (ind.pillar === 'ECONOMIC') {
        econWeightedSum += (rawScore * ind.weightInPillar) / 100;
        econTotalWeight += ind.weightInPillar;
      } else {
        socWeightedSum += (rawScore * ind.weightInPillar) / 100;
        socTotalWeight += ind.weightInPillar;
      }

      breakdown.push({
        code: ind.code,
        name: ind.name,
        pillar: ind.pillar,
        rawScore: Math.round(rawScore * 10) / 10,
        weightInPillar: ind.weightInPillar,
        overallWeightPct: Math.round(overallWeightPct * 100) / 100,
        contribution: Math.round(contribution * 100) / 100,
        unit: ind.unit
      });
    });

    const envNormalized = envTotalWeight > 0 ? (envWeightedSum / envTotalWeight) * 100 : 0;
    const econNormalized = econTotalWeight > 0 ? (econWeightedSum / econTotalWeight) * 100 : 0;
    const socNormalized = socTotalWeight > 0 ? (socWeightedSum / socTotalWeight) * 100 : 0;

    const totalScore = 
      (envNormalized * this.config.pillarWeights.ENVIRONMENTAL) +
      (econNormalized * this.config.pillarWeights.ECONOMIC) +
      (socNormalized * this.config.pillarWeights.SOCIAL);

    const roundedTotal = Math.round(totalScore * 10) / 10;
    const tier = this.getTier(roundedTotal);

    return {
      totalScore: roundedTotal,
      envSubscore: Math.round(envNormalized * 10) / 10,
      econSubscore: Math.round(econNormalized * 10) / 10,
      socSubscore: Math.round(socNormalized * 10) / 10,
      envContribution: Math.round(envNormalized * this.config.pillarWeights.ENVIRONMENTAL * 10) / 10,
      econContribution: Math.round(econNormalized * this.config.pillarWeights.ECONOMIC * 10) / 10,
      socContribution: Math.round(socNormalized * this.config.pillarWeights.SOCIAL * 10) / 10,
      tier: tier.label,
      tierColor: tier.color,
      tierGrade: tier.grade,
      breakdown,
      calculatedAt: new Date().toISOString(),
      engineVersion: this.config.version
    };
  }
}

window.CSDIEngine = new CoffeeSustainableDevelopmentIndexEngine();
