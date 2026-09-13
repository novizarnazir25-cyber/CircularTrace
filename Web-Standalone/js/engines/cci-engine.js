/**
 * CIRCULARTRACE - Coffee Circularity Index (CCI) Engine
 * Independent, decoupled calculation engine for Circular Economy Performance.
 *
 * Configurable indicators, weights, and thresholds to support academic research,
 * EUDR adaptation, LCA/carbon studies, and IoT sensor streams.
 */

class CoffeeCircularityIndexEngine {
  constructor() {
    this.storageKey = 'circularTrace_cci_config';
    this.initConfiguration();
  }

  getDefaultConfig() {
    return {
      version: "2.1-research",
      categoryWeights: {
        FARMER: 0.35,    // 35% overall weight from on-farm regenerative circularity
        PROCESSOR: 0.65  // 65% overall weight from post-harvest valorization & recovery
      },
      indicators: [
        // FARMER CIRCULARITY INDICATORS (Sum = 100 within Farmer category)
        {
          code: 'FARM_ORGANIC_WASTE',
          category: 'FARMER',
          name: 'Pemanfaatan Limbah Organik Kebun (Kompos & Mulsa)',
          description: 'Persentase sisa pangkasan dan limbah biomassa kebun yang dikembalikan ke tanah',
          weightInCategory: 30, // 30% of Farmer = 10.5% overall
          unit: '%',
          benchmark: '>= 80% = Maksimal (100 poin)'
        },
        {
          code: 'FARM_SHADE_DIVERSITY',
          category: 'FARMER',
          name: 'Konservasi Agroforestri & Pohon Naungan',
          description: 'Tingkat tutupan kanopi dan diversitas tanaman penaung multi-strata',
          weightInCategory: 30, // 30% of Farmer = 10.5% overall
          unit: 'skor',
          benchmark: 'Agroforestri polikultur = 100, Monokultur = 20'
        },
        {
          code: 'FARM_WATER_STEWARDSHIP',
          category: 'FARMER',
          name: 'Pemanenan Air Hujan & Konservasi Air',
          description: 'Penerapan rorak, embung, dan efisiensi air di tingkat budidaya',
          weightInCategory: 20, // 20% of Farmer = 7.0% overall
          unit: '%',
          benchmark: '>= 75% = 100 poin'
        },
        {
          code: 'FARM_RENEWABLE_INPUTS',
          category: 'FARMER',
          name: 'Substitusi Pupuk Organik & Pupuk Hayati',
          description: 'Rasio penggunaan input pupuk/pestisida organik dibanding sintetis',
          weightInCategory: 20, // 20% of Farmer = 7.0% overall
          unit: '%',
          benchmark: '>= 90% Organik = 100 poin'
        },

        // PROCESSOR CIRCULARITY INDICATORS (Sum = 100 within Processor category)
        {
          code: 'PROC_PULP_VALORIZATION',
          category: 'PROCESSOR',
          name: 'Tingkat Valorisasi Limbah Ceri (Pulp & Skin ke Cascara/Kompos)',
          description: 'Rasio limbah kulit buah kopi yang berhasil divalorisasi bernilai tambah',
          weightInCategory: 35, // 35% of Processor = 22.75% overall
          unit: '%',
          benchmark: 'Valorized / Generated * 100'
        },
        {
          code: 'PROC_WASTEWATER_TREATMENT',
          category: 'PROCESSOR',
          name: 'Pengolahan & Resirkulasi Air Limbah Pengolahan',
          description: 'Sistem IPAL biologis, fitoremediasi, atau siklus tertutup air pencucian',
          weightInCategory: 25, // 25% of Processor = 16.25% overall
          unit: 'skor',
          benchmark: 'Anaerobic + wetland = 100, Pembuangan langsung = 0'
        },
        {
          code: 'PROC_PARCHMENT_RECOVERY',
          category: 'PROCESSOR',
          name: 'Valorisasi Kulit Tanduk (Parchment/Husk ke Biochar/Briket)',
          description: 'Pemanfaatan kulit tanduk dan sekam sebagai pembenah tanah atau energi terbarukan',
          weightInCategory: 15, // 15% of Processor = 9.75% overall
          unit: '%',
          benchmark: '>= 80% dimanfaatkan = 100 poin'
        },
        {
          code: 'PROC_ENERGY_EFFICIENCY',
          category: 'PROCESSOR',
          name: 'Pemanfaatan Energi Terbarukan (Solar Dome Drying)',
          description: 'Rasio pengeringan matahari/solar dome dibanding pemanas mekanik berbahan fosil',
          weightInCategory: 15, // 15% of Processor = 9.75% overall
          unit: '%',
          benchmark: '100% Solar / Sun-dried = 100 poin'
        },
        {
          code: 'PROC_CIRCULAR_PACKAGING',
          category: 'PROCESSOR',
          name: 'Pemulihan Material & Kemasan Sirkular',
          description: 'Penggunaan karung goni/grainpro reusable atau material daur ulang',
          weightInCategory: 10, // 10% of Processor = 6.5% overall
          unit: 'skor',
          benchmark: 'Eco-barrier reusable = 100'
        }
      ],
      tiers: [
        { min: 81, max: 100, label: 'Very High Circularity', color: '#15803d', grade: 'A+' },
        { min: 61, max: 80,  label: 'High Circularity',      color: '#16a34a', grade: 'A' },
        { min: 41, max: 60,  label: 'Moderate Circularity',  color: '#d97706', grade: 'B' },
        { min: 21, max: 40,  label: 'Low Circularity',       color: '#ea580c', grade: 'C' },
        { min: 0,  max: 20,  label: 'Linear Economy (High Waste)', color: '#dc2626', grade: 'D' }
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
        console.warn('Invalid saved CCI config, reverting to default', e);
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

  updateIndicatorWeight(code, newWeightInCategory) {
    const indicator = this.config.indicators.find(i => i.code === code);
    if (indicator) {
      indicator.weightInCategory = parseFloat(newWeightInCategory);
      this.saveConfiguration();
    }
  }

  updateCategoryWeights(farmerWeight, processorWeight) {
    this.config.categoryWeights.FARMER = parseFloat(farmerWeight);
    this.config.categoryWeights.PROCESSOR = parseFloat(processorWeight);
    this.saveConfiguration();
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
   * Calculate CCI Score from Verified Farm & Processing Data
   * @param {Object} inputData
   * {
   *   farm: { organicWastePct, shadeSystem, waterConservationPct, organicInputsPct },
   *   processing: { wasteGeneratedKg, wasteValorizedKg, wastewaterTreatment, parchmentValorizedPct, dryingMethod, packagingType }
   * }
   */
  calculateScore(inputData = {}) {
    const farm = inputData.farm || {};
    const proc = inputData.processing || {};

    const breakdown = [];

    // Helper to evaluate indicators
    const evaluateValue = (code) => {
      switch (code) {
        // FARMER
        case 'FARM_ORGANIC_WASTE':
          return Math.min(100, Math.max(0, parseFloat(farm.organicWastePct || 85)));
        case 'FARM_SHADE_DIVERSITY':
          if (farm.shadeSystem === 'Agroforestry Polikultur' || farm.shadeSystem === 'Agroforestry') return 95;
          if (farm.shadeSystem === 'Semi-shade' || farm.shadeSystem === 'Penaung Ringan') return 75;
          return 30;
        case 'FARM_WATER_STEWARDSHIP':
          return Math.min(100, Math.max(0, parseFloat(farm.waterConservationPct || 80)));
        case 'FARM_RENEWABLE_INPUTS':
          return Math.min(100, Math.max(0, parseFloat(farm.organicInputsPct || 90)));

        // PROCESSOR
        case 'PROC_PULP_VALORIZATION': {
          const gen = parseFloat(proc.wasteGeneratedKg) || 420;
          const val = parseFloat(proc.wasteValorizedKg) || 350;
          if (gen <= 0) return 100;
          return Math.min(100, Math.max(0, (val / gen) * 100));
        }
        case 'PROC_WASTEWATER_TREATMENT':
          if (proc.wastewaterTreatment === 'Biological IPAL + Wetland' || proc.wastewaterTreatment === 'Biologis Lengkap') return 92;
          if (proc.wastewaterTreatment === 'Kolam Anaerob') return 70;
          if (proc.wastewaterTreatment === 'Filtrasi Sederhana') return 50;
          return 20;
        case 'PROC_PARCHMENT_RECOVERY':
          return Math.min(100, Math.max(0, parseFloat(proc.parchmentValorizedPct || 80)));
        case 'PROC_ENERGY_EFFICIENCY':
          if (proc.dryingMethod === 'Solar Dome + Raised Beds' || proc.dryingMethod === 'Solar Dome' || proc.dryingMethod === 'Raised Bed Sun Dried') return 95;
          if (proc.dryingMethod === 'Hybrid Solar-Biomass') return 85;
          return 40;
        case 'PROC_CIRCULAR_PACKAGING':
          if (proc.packagingType === 'GrainPro Reusable Eco-Liner' || proc.packagingType === 'Karung Goni Ramah Lingkungan') return 90;
          return 60;
        default:
          return 75;
      }
    };

    let farmerWeightedSum = 0;
    let farmerTotalWeight = 0;
    let procWeightedSum = 0;
    let procTotalWeight = 0;

    this.config.indicators.forEach(ind => {
      const rawScore = evaluateValue(ind.code);
      const overallWeightPct = ind.category === 'FARMER'
        ? (ind.weightInCategory * this.config.categoryWeights.FARMER)
        : (ind.weightInCategory * this.config.categoryWeights.PROCESSOR);

      const contributionToTotal = (rawScore * overallWeightPct) / 100;

      if (ind.category === 'FARMER') {
        farmerWeightedSum += (rawScore * ind.weightInCategory) / 100;
        farmerTotalWeight += ind.weightInCategory;
      } else {
        procWeightedSum += (rawScore * ind.weightInCategory) / 100;
        procTotalWeight += ind.weightInCategory;
      }

      breakdown.push({
        code: ind.code,
        name: ind.name,
        category: ind.category,
        rawScore: Math.round(rawScore * 10) / 10,
        weightInCategory: ind.weightInCategory,
        overallWeightPct: Math.round(overallWeightPct * 100) / 100,
        contributionToTotal: Math.round(contributionToTotal * 100) / 100,
        unit: ind.unit
      });
    });

    const farmerNormalized = farmerTotalWeight > 0 ? (farmerWeightedSum / farmerTotalWeight) * 100 : 0;
    const procNormalized = procTotalWeight > 0 ? (procWeightedSum / procTotalWeight) * 100 : 0;

    const totalCciScore = 
      (farmerNormalized * this.config.categoryWeights.FARMER) + 
      (procNormalized * this.config.categoryWeights.PROCESSOR);

    const roundedTotal = Math.round(totalCciScore * 10) / 10;
    const tier = this.getTier(roundedTotal);

    return {
      totalScore: roundedTotal,
      farmerContribution: Math.round(farmerNormalized * this.config.categoryWeights.FARMER * 10) / 10,
      processorContribution: Math.round(procNormalized * this.config.categoryWeights.PROCESSOR * 10) / 10,
      farmerSubscore: Math.round(farmerNormalized * 10) / 10,
      processorSubscore: Math.round(procNormalized * 10) / 10,
      tier: tier.label,
      tierColor: tier.color,
      tierGrade: tier.grade,
      breakdown,
      calculatedAt: new Date().toISOString(),
      engineVersion: this.config.version
    };
  }
}

window.CCIEngine = new CoffeeCircularityIndexEngine();
