export interface AllocationInput {
  parentLotCode: string;
  totalInputWeightKg: number;
  specialtyWeightKg: number;
  lowGradeWeightKg: number;
  rejectWeightKg: number;
}

export interface AllocationResult {
  isBalanced: boolean;
  totalInputWeightKg: number;
  totalAllocatedWeightKg: number;
  specialtyRatioPercent: number;
  lowGradeRatioPercent: number;
  rejectRatioPercent: number;
  childLotCodes: {
    specialty: string;
    lowGrade: string;
    reject: string;
  };
  discrepancyKg: number;
  errorMessage: string | null;
}

export class AllocationEngine {
  /**
   * Validates Green Bean Allocation (Specialty + Low Grade + Reject = Input Lot)
   * Generates Child Lot IDs preserving Parent Genealogy link.
   */
  static allocate(input: AllocationInput): AllocationResult {
    const totalAllocated = input.specialtyWeightKg + input.lowGradeWeightKg + input.rejectWeightKg;
    const discrepancy = Math.abs(totalAllocated - input.totalInputWeightKg);
    const isBalanced = discrepancy < 0.01; // exact match within floating point precision

    const specialtyRatio = input.totalInputWeightKg > 0 ? (input.specialtyWeightKg / input.totalInputWeightKg) * 100 : 0;
    const lowGradeRatio = input.totalInputWeightKg > 0 ? (input.lowGradeWeightKg / input.totalInputWeightKg) * 100 : 0;
    const rejectRatio = input.totalInputWeightKg > 0 ? (input.rejectWeightKg / input.totalInputWeightKg) * 100 : 0;

    let errorMessage: string | null = null;
    if (!isBalanced) {
      errorMessage = `Allocation Balance Error: Specialty (${input.specialtyWeightKg} kg) + Low Grade (${input.lowGradeWeightKg} kg) + Reject (${input.rejectWeightKg} kg) = ${totalAllocated} kg, which does not match Input Green Bean weight (${input.totalInputWeightKg} kg).`;
    }

    return {
      isBalanced,
      totalInputWeightKg: input.totalInputWeightKg,
      totalAllocatedWeightKg: parseFloat(totalAllocated.toFixed(2)),
      specialtyRatioPercent: parseFloat(specialtyRatio.toFixed(1)),
      lowGradeRatioPercent: parseFloat(lowGradeRatio.toFixed(1)),
      rejectRatioPercent: parseFloat(rejectRatio.toFixed(1)),
      childLotCodes: {
        specialty: `${input.parentLotCode}-SP`,
        lowGrade: `${input.parentLotCode}-LG`,
        reject: `${input.parentLotCode}-RJ`,
      },
      discrepancyKg: parseFloat(discrepancy.toFixed(2)),
      errorMessage,
    };
  }
}
