/**
 * Rate calculator configuration
 * All pricing logic and constants in one place
 */

export const RATE_CONFIG = {
  // Base rates per video (in INR)
  experience: {
    beginner: { min: 1500, max: 5000, label: "Beginner (0-3 months)" },
    intermediate: { min: 5000, max: 15000, label: "Intermediate (3+ months)" },
  },

  // Multipliers for paid ad use
  paidAd: {
    lowEndMultiplier: 1.5, // adds 50% to low end
    highEndMultiplier: 2.0, // adds 100% to high end
  },

  // Multipliers for category exclusivity
  exclusivity: {
    lowEndMultiplier: 1.5,
    highEndMultiplier: 2.0,
  },

  // Usage period options (days)
  usagePeriods: [
    { value: 30, label: "30 days" },
    { value: 60, label: "60 days" },
    { value: 90, label: "90 days" },
  ],
} as const;

export type ExperienceLevel = keyof typeof RATE_CONFIG.experience;
