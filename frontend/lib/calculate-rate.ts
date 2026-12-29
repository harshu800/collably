import { RATE_CONFIG, type ExperienceLevel } from "./rate-calculator-config";

export interface RateCalculationInput {
  experience: ExperienceLevel;
  numberOfVideos: number;
  paidAdUse: boolean;
  usagePeriod: number;
  categoryExclusivity: boolean;
}

export interface RateCalculationResult {
  min: number;
  max: number;
  usagePeriod: number;
  breakdown: {
    baseMin: number;
    baseMax: number;
    afterPaidAdMin: number;
    afterPaidAdMax: number;
    finalMin: number;
    finalMax: number;
  };
}

export function calculateRate(input: RateCalculationInput): RateCalculationResult {
  const baseRate = RATE_CONFIG.experience[input.experience];

  // Step 1: Base rate × number of videos
  let minRate = baseRate.min * input.numberOfVideos;
  let maxRate = baseRate.max * input.numberOfVideos;

  const breakdown = {
    baseMin: minRate,
    baseMax: maxRate,
    afterPaidAdMin: minRate,
    afterPaidAdMax: maxRate,
    finalMin: minRate,
    finalMax: maxRate,
  };

  // Step 2: Apply paid ad multiplier if selected
  if (input.paidAdUse) {
    minRate = minRate * RATE_CONFIG.paidAd.lowEndMultiplier;
    maxRate = maxRate * RATE_CONFIG.paidAd.highEndMultiplier;
    breakdown.afterPaidAdMin = minRate;
    breakdown.afterPaidAdMax = maxRate;
  }

  // Step 3: Apply exclusivity multiplier if selected
  if (input.categoryExclusivity) {
    minRate = minRate * RATE_CONFIG.exclusivity.lowEndMultiplier;
    maxRate = maxRate * RATE_CONFIG.exclusivity.highEndMultiplier;
  }

  breakdown.finalMin = Math.round(minRate);
  breakdown.finalMax = Math.round(maxRate);

  return {
    min: Math.round(minRate),
    max: Math.round(maxRate),
    usagePeriod: input.usagePeriod,
    breakdown,
  };
}

export function formatINR(amount: number): string {
  return `₹${amount.toLocaleString("en-IN")}`;
}
