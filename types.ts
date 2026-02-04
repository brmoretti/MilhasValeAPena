
export interface MilestoneOption {
  id: string;
  cashValue: number;
  milesValue: number;
  label?: string;
}

export interface CalculationResult {
  optionId: string;
  totalCashEffective: number;
  savingsVsFullCash: number;
  cpm: number; // Cost Per Mille (Value per 1000 miles)
}

export interface BaseSettings {
  fullTicketPrice: number;
  discountPercentage: number;
  redemptionFee: number;
}
