export interface RoastInput {
  parentLotCode: string;
  greenWeightKg: number;
  roastedWeightKg: number;
  roastLevel: 'LIGHT' | 'MEDIUM_LIGHT' | 'MEDIUM' | 'MEDIUM_DARK' | 'DARK';
  chargeTempC: number;
  dropTempC: number;
  firstCrackTimeMin?: number;
  firstCrackTempC?: number;
  totalRoastDurationMin: number;
}

export interface RoastResult {
  weightLossKg: number;
  weightLossPercent: number;
  isValidShrinkage: boolean;
  warning?: string;
  childLotCode: string;
  suggestedAgtron: number;
}

export interface PackagingInput {
  roastedLotCode: string;
  availableRoastedWeightKg: number;
  packageSizeGrams: number;
  packageCount: number;
  packagingType: string;
}

export interface PackagingResult {
  totalPackWeightKg: number;
  isWeightValid: boolean;
  remainingRoastedWeightKg: number;
  childLotCode: string;
  errorMessage?: string;
}

export class RoastEngine {
  /**
   * Calculates roasting weight loss and validates physical shrinkage bounds
   */
  static calculateRoast(input: RoastInput): RoastResult {
    const { greenWeightKg, roastedWeightKg, roastLevel, parentLotCode } = input;

    if (greenWeightKg <= 0) {
      throw new Error('Bobot green bean input harus lebih dari 0 kg');
    }

    if (roastedWeightKg >= greenWeightKg) {
      throw new Error('Bobot roasted bean tidak boleh lebih besar atau sama dengan bobot green bean');
    }

    const weightLossKg = parseFloat((greenWeightKg - roastedWeightKg).toFixed(2));
    const weightLossPercent = parseFloat(((weightLossKg / greenWeightKg) * 100).toFixed(2));

    // Expected shrinkage ranges per roast level
    const bounds: Record<string, { min: number; max: number; agtron: number }> = {
      LIGHT: { min: 10.0, max: 13.5, agtron: 80 },
      MEDIUM_LIGHT: { min: 12.0, max: 14.5, agtron: 72 },
      MEDIUM: { min: 13.5, max: 16.5, agtron: 62 },
      MEDIUM_DARK: { min: 15.5, max: 18.5, agtron: 50 },
      DARK: { min: 17.5, max: 22.0, agtron: 38 },
    };

    const targetBound = bounds[roastLevel] || bounds.MEDIUM;
    let warning: string | undefined;

    if (weightLossPercent < targetBound.min || weightLossPercent > targetBound.max) {
      warning = `Susut sangrai (${weightLossPercent}%) berada di luar rentang tipikal untuk profil ${roastLevel} (${targetBound.min}% - ${targetBound.max}%).`;
    }

    const isValidShrinkage = weightLossPercent >= 8.0 && weightLossPercent <= 25.0;

    // Generate child roasted bean code
    let childLotCode = parentLotCode.replace('-SP-', '-RB-');
    if (!childLotCode.includes('-RB-')) {
      childLotCode = `${parentLotCode}-RB`;
    }

    return {
      weightLossKg,
      weightLossPercent,
      isValidShrinkage,
      warning,
      childLotCode,
      suggestedAgtron: targetBound.agtron,
    };
  }

  /**
   * Calculates packaging material balance and ensures pack weight does not exceed input
   */
  static calculatePackaging(input: PackagingInput): PackagingResult {
    const { availableRoastedWeightKg, packageSizeGrams, packageCount, roastedLotCode } = input;

    if (packageSizeGrams <= 0 || packageCount <= 0) {
      throw new Error('Ukuran kemasan dan jumlah pack harus bernilai positif');
    }

    const totalPackWeightKg = parseFloat(((packageSizeGrams * packageCount) / 1000).toFixed(2));
    const isWeightValid = totalPackWeightKg <= availableRoastedWeightKg + 0.05; // 50g tolerance
    const remainingRoastedWeightKg = parseFloat(Math.max(0, availableRoastedWeightKg - totalPackWeightKg).toFixed(2));

    let childLotCode = roastedLotCode.replace('-RB-', '-PK-');
    if (!childLotCode.includes('-PK-')) {
      childLotCode = `${roastedLotCode}-PK`;
    }

    return {
      totalPackWeightKg,
      isWeightValid,
      remainingRoastedWeightKg,
      childLotCode,
      errorMessage: isWeightValid
        ? undefined
        : `Total berat kemasan (${totalPackWeightKg} kg) melebihi ketersediaan biji sangrai (${availableRoastedWeightKg} kg)!`,
    };
  }
}
