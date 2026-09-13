/**
 * CIRCULARTRACE - Material Balance & Mass Flow Engine
 * Enforces thermodynamic law of mass conservation:
 * Input = Products + By-Products + Waste + Process Loss (Moisture Evaporation)
 *
 * Provides real-time yield validation, anomaly alerts, and valorization rates.
 */

class MassBalanceEngine {
  constructor() {
    this.thresholds = {
      processingYield: { min: 14.0, max: 22.0 }, // Arabica Cherry to Green Bean standard (16-20%)
      roastingYield: { min: 80.0, max: 88.0 },    // Green Bean to Roasted Bean (12-20% weight loss)
      packagingTolerancePct: 1.0                  // Max 1% acceptable discrepancy in bagging
    };
  }

  /**
   * Calculate and validate Processing Material Balance
   * @param {number} cherryInputKg
   * @param {number} greenBeanOutputKg
   * @param {Array} wasteItems - array of { wasteType, quantityGenerated, valorizedQuantity }
   * @param {number} measuredLossKg - optional moisture loss
   */
  calculateProcessingBalance(cherryInputKg, greenBeanOutputKg, wasteItems = [], measuredLossKg = null) {
    const cherryInput = parseFloat(cherryInputKg) || 0;
    const greenBean = parseFloat(greenBeanOutputKg) || 0;

    let totalWasteGenerated = 0;
    let totalWasteValorized = 0;

    wasteItems.forEach(item => {
      const gen = parseFloat(item.quantityGenerated) || 0;
      const val = parseFloat(item.valorizedQuantity) || 0;
      totalWasteGenerated += gen;
      totalWasteValorized += val;
    });

    const unvalorizedWaste = Math.max(0, totalWasteGenerated - totalWasteValorized);
    const byproductsValorized = totalWasteValorized;

    // Process loss (mostly water evaporation during drying from 65% to 11-12% moisture)
    let processLoss = measuredLossKg !== null 
      ? parseFloat(measuredLossKg) 
      : cherryInput - (greenBean + totalWasteGenerated);

    if (processLoss < 0) processLoss = 0;

    const totalOutputSum = greenBean + byproductsValorized + unvalorizedWaste + processLoss;
    const discrepancy = Math.abs(cherryInput - totalOutputSum);
    const isBalanced = discrepancy < 0.5; // Within 0.5 kg precision

    // Key metrics
    const greenBeanYieldPct = cherryInput > 0 ? (greenBean / cherryInput) * 100 : 0;
    const valorizationRatePct = totalWasteGenerated > 0 
      ? (totalWasteValorized / totalWasteGenerated) * 100 
      : 0;
    const wasteRatioPct = cherryInput > 0 ? (totalWasteGenerated / cherryInput) * 100 : 0;
    const lossRatioPct = cherryInput > 0 ? (processLoss / cherryInput) * 100 : 0;

    // Anomaly checks
    const warnings = [];
    if (greenBeanYieldPct < this.thresholds.processingYield.min) {
      warnings.push(`Rendemen green bean rendah (${greenBeanYieldPct.toFixed(1)}%). Normal Arabika: 15-20%. Periksa kadar air atau losses.`);
    } else if (greenBeanYieldPct > this.thresholds.processingYield.max) {
      warnings.push(`Rendemen green bean di atas batas wajar (${greenBeanYieldPct.toFixed(1)}%). Pastikan kadar air sudah 11-12%.`);
    }

    if (greenBean + totalWasteGenerated > cherryInput) {
      warnings.push(`Total output fisik (${(greenBean + totalWasteGenerated).toFixed(1)} kg) melebihi input ceri (${cherryInput} kg)!`);
    }

    return {
      inputWeightKg: cherryInput,
      greenBeanWeightKg: greenBean,
      byproductsValorizedKg: byproductsValorized,
      unvalorizedWasteKg: unvalorizedWaste,
      processLossKg: Math.round(processLoss * 100) / 100,
      totalOutputSum: Math.round(totalOutputSum * 100) / 100,
      greenBeanYieldPct: Math.round(greenBeanYieldPct * 100) / 100,
      valorizationRatePct: Math.round(valorizationRatePct * 100) / 100,
      wasteRatioPct: Math.round(wasteRatioPct * 100) / 100,
      lossRatioPct: Math.round(lossRatioPct * 100) / 100,
      isBalanced,
      discrepancyKg: Math.round(discrepancy * 100) / 100,
      warnings,
      status: warnings.length === 0 ? 'BALANCED' : 'WARNING'
    };
  }

  /**
   * Validate Warehouse Allocation (Specialty + Low Grade + Reject = Green Bean Input)
   */
  calculateWarehouseAllocation(inputGreenBeanKg, specialtyKg, lowGradeKg, rejectKg) {
    const input = parseFloat(inputGreenBeanKg) || 0;
    const specialty = parseFloat(specialtyKg) || 0;
    const lowGrade = parseFloat(lowGradeKg) || 0;
    const reject = parseFloat(rejectKg) || 0;

    const totalAllocated = specialty + lowGrade + reject;
    const diff = Math.abs(input - totalAllocated);
    const isBalanced = diff < 0.1;

    const specialtyRatioPct = input > 0 ? (specialty / input) * 100 : 0;
    const lowGradeRatioPct = input > 0 ? (lowGrade / input) * 100 : 0;
    const rejectRatioPct = input > 0 ? (reject / input) * 100 : 0;

    const warnings = [];
    if (!isBalanced) {
      if (totalAllocated > input) {
        warnings.push(`Total alokasi (${totalAllocated} kg) melebihi green bean input (${input} kg) selisih +${(totalAllocated - input).toFixed(2)} kg`);
      } else {
        warnings.push(`Terdapat green bean yang belum dialokasikan (${(input - totalAllocated).toFixed(2)} kg)`);
      }
    }

    return {
      inputGreenBeanKg: input,
      specialtyKg,
      lowGradeKg,
      rejectKg,
      totalAllocatedKg: totalAllocated,
      specialtyRatioPct: Math.round(specialtyRatioPct * 100) / 100,
      lowGradeRatioPct: Math.round(lowGradeRatioPct * 100) / 100,
      rejectRatioPct: Math.round(rejectRatioPct * 100) / 100,
      isBalanced,
      differenceKg: Math.round((input - totalAllocated) * 100) / 100,
      warnings,
      status: isBalanced ? 'BALANCED' : 'ANOMALY'
    };
  }

  /**
   * Validate Roastery Mass Balance (Roasted Coffee / Green Bean Input * 100)
   */
  calculateRoasteryYield(greenBeanInputKg, roastedOutputKg) {
    const greenBean = parseFloat(greenBeanInputKg) || 0;
    const roasted = parseFloat(roastedOutputKg) || 0;

    const roastYieldPct = greenBean > 0 ? (roasted / greenBean) * 100 : 0;
    const weightLossKg = greenBean - roasted;
    const weightLossPct = greenBean > 0 ? (weightLossKg / greenBean) * 100 : 0;

    const warnings = [];
    if (roastYieldPct > 90) {
      warnings.push(`Rendemen sangrai tidak wajar (${roastYieldPct.toFixed(1)}%). Kehilangan bobot sangrai normal berkisar 12-18%.`);
    } else if (roastYieldPct < 75) {
      warnings.push(`Rendemen sangrai sangat rendah (${roastYieldPct.toFixed(1)}%), indikasi sangrai over-dark atau tumpah.`);
    }

    return {
      greenBeanInputKg: greenBean,
      roastedOutputKg: roasted,
      weightLossKg: Math.round(weightLossKg * 100) / 100,
      roastYieldPct: Math.round(roastYieldPct * 100) / 100,
      weightLossPct: Math.round(weightLossPct * 100) / 100,
      warnings,
      status: warnings.length === 0 ? 'BALANCED' : 'WARNING'
    };
  }

  /**
   * Validate Packaging Balance (Pack size * count <= roasted available)
   */
  calculatePackagingBalance(roastedAvailableKg, packSizeGrams, numberOfPacks) {
    const roasted = parseFloat(roastedAvailableKg) || 0;
    const sizeG = parseInt(packSizeGrams, 10) || 0;
    const count = parseInt(numberOfPacks, 10) || 0;

    const totalPackedKg = (sizeG * count) / 1000;
    const remainderKg = roasted - totalPackedKg;
    const isValid = totalPackedKg <= (roasted + 0.05);

    const warnings = [];
    if (!isValid) {
      warnings.push(`Total kemasan (${totalPackedKg.toFixed(2)} kg) melebihi kopi sangrai yang tersedia (${roasted} kg)`);
    }

    return {
      roastedAvailableKg: roasted,
      packSizeGrams: sizeG,
      numberOfPacks: count,
      totalPackedKg: Math.round(totalPackedKg * 100) / 100,
      remainderKg: Math.round(remainderKg * 100) / 100,
      isValid,
      warnings
    };
  }
}

window.MassBalance = new MassBalanceEngine();
