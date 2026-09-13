export interface WasteItemInput {
  wasteType: string;
  quantity: number;
  unit?: string;
  destination: string;
  valorizedQuantity?: number;
  valorizationMethod?: string;
}

export interface MaterialBalanceResult {
  inputCherryKg: number;
  greenBeanYieldKg: number;
  byProductsTotalKg: number;
  wasteTotalKg: number;
  valorizedTotalKg: number;
  processLossKg: number;
  yieldPercent: number;
  valorizationPercent: number;
  lossPercent: number;
  isBalanced: boolean;
  anomalyWarning: string | null;
}

/**
 * Pure Domain Engine for Mass Balance & Circular Economy Valorization in Coffee Postharvest Processing
 */
export class MassBalanceEngine {
  static calculate(inputCherryKg: number, greenBeanYieldKg: number, wasteItems: WasteItemInput[]): MaterialBalanceResult {
    let wasteTotalKg = 0;
    let valorizedTotalKg = 0;
    let byProductsTotalKg = 0;

    for (const item of wasteItems) {
      const q = item.quantity || 0;
      const v = item.valorizedQuantity || 0;
      wasteTotalKg += q;
      valorizedTotalKg += v;

      // By-products are valorized biomass (e.g. cascara, parchment for biochar, compost)
      if (item.destination === 'VALORIZED' || item.valorizationMethod) {
        byProductsTotalKg += v;
      }
    }

    // Yield % (Green bean out / Cherry in)
    const yieldPercent = inputCherryKg > 0 ? (greenBeanYieldKg / inputCherryKg) * 100 : 0;

    // Valorization % (Valorized waste / Total waste generated)
    const valorizationPercent = wasteTotalKg > 0 ? (valorizedTotalKg / wasteTotalKg) * 100 : 0;

    // Mass balance: Input = GreenBean + Waste + Moisture Loss
    // Process Loss (moisture evaporated during sun drying from ~65% fresh cherry moisture down to 11-12% dry green bean)
    const totalPhysicalOutput = greenBeanYieldKg + wasteTotalKg;
    const processLossKg = Math.max(0, inputCherryKg - totalPhysicalOutput);
    const lossPercent = inputCherryKg > 0 ? (processLossKg / inputCherryKg) * 100 : 0;

    let isBalanced = true;
    let anomalyWarning: string | null = null;

    // Agronomic & Physical Validation Checks:
    if (totalPhysicalOutput > inputCherryKg * 1.02) {
      isBalanced = false;
      anomalyWarning = `Mass Conservation Violation: Total outputs (${totalPhysicalOutput.toFixed(1)} kg) exceed cherry input (${inputCherryKg.toFixed(1)} kg) by >2%!`;
    } else if (yieldPercent > 26.0) {
      anomalyWarning = `High Yield Anomaly: Green bean yield of ${yieldPercent.toFixed(1)}% is unusually high for coffee cherry (expected range: 16% - 22%).`;
    } else if (yieldPercent < 12.0 && yieldPercent > 0) {
      anomalyWarning = `Low Yield Warning: Green bean yield of ${yieldPercent.toFixed(1)}% is below standard recovery thresholds (expected >14%).`;
    } else if (valorizedTotalKg > wasteTotalKg) {
      isBalanced = false;
      anomalyWarning = `Circularity Error: Valorized waste (${valorizedTotalKg} kg) cannot exceed total waste generated (${wasteTotalKg} kg)!`;
    }

    return {
      inputCherryKg,
      greenBeanYieldKg,
      byProductsTotalKg,
      wasteTotalKg,
      valorizedTotalKg,
      processLossKg: parseFloat(processLossKg.toFixed(2)),
      yieldPercent: parseFloat(yieldPercent.toFixed(2)),
      valorizationPercent: parseFloat(valorizationPercent.toFixed(2)),
      lossPercent: parseFloat(lossPercent.toFixed(2)),
      isBalanced,
      anomalyWarning,
    };
  }
}
