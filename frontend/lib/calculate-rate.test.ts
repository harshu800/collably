import { describe, it, expect } from "vitest";
import { calculateRate, formatINR } from "./calculate-rate";
import { RATE_CONFIG } from "./rate-calculator-config";

describe("calculateRate", () => {
  it("calculates base rate for beginner with 1 video", () => {
    const result = calculateRate({
      experience: "beginner",
      numberOfVideos: 1,
      paidAdUse: false,
      usagePeriod: 30,
      categoryExclusivity: false,
    });

    expect(result.min).toBe(1500);
    expect(result.max).toBe(5000);
  });

  it("calculates base rate for intermediate with 1 video", () => {
    const result = calculateRate({
      experience: "intermediate",
      numberOfVideos: 1,
      paidAdUse: false,
      usagePeriod: 30,
      categoryExclusivity: false,
    });

    expect(result.min).toBe(5000);
    expect(result.max).toBe(15000);
  });

  it("multiplies by number of videos", () => {
    const result = calculateRate({
      experience: "beginner",
      numberOfVideos: 3,
      paidAdUse: false,
      usagePeriod: 30,
      categoryExclusivity: false,
    });

    expect(result.min).toBe(1500 * 3);
    expect(result.max).toBe(5000 * 3);
  });

  it("adds 50% to low end and 100% to high end for paid ads", () => {
    const result = calculateRate({
      experience: "beginner",
      numberOfVideos: 1,
      paidAdUse: true,
      usagePeriod: 30,
      categoryExclusivity: false,
    });

    // Base: 1500-5000
    // Paid ad: 1500 * 1.5 = 2250, 5000 * 2.0 = 10000
    expect(result.min).toBe(2250);
    expect(result.max).toBe(10000);
  });

  it("multiplies by 1.5 (low) and 2 (high) for exclusivity", () => {
    const result = calculateRate({
      experience: "beginner",
      numberOfVideos: 1,
      paidAdUse: false,
      usagePeriod: 30,
      categoryExclusivity: true,
    });

    // Base: 1500-5000
    // Exclusivity: 1500 * 1.5 = 2250, 5000 * 2.0 = 10000
    expect(result.min).toBe(2250);
    expect(result.max).toBe(10000);
  });

  it("applies both paid ad and exclusivity multipliers correctly", () => {
    const result = calculateRate({
      experience: "beginner",
      numberOfVideos: 1,
      paidAdUse: true,
      usagePeriod: 30,
      categoryExclusivity: true,
    });

    // Base: 1500-5000
    // After paid ad: 1500 * 1.5 = 2250, 5000 * 2.0 = 10000
    // After exclusivity: 2250 * 1.5 = 3375, 10000 * 2.0 = 20000
    expect(result.min).toBe(3375);
    expect(result.max).toBe(20000);
  });

  it("includes usage period in result without changing amount", () => {
    const result30 = calculateRate({
      experience: "beginner",
      numberOfVideos: 1,
      paidAdUse: false,
      usagePeriod: 30,
      categoryExclusivity: false,
    });

    const result90 = calculateRate({
      experience: "beginner",
      numberOfVideos: 1,
      paidAdUse: false,
      usagePeriod: 90,
      categoryExclusivity: false,
    });

    expect(result30.min).toBe(result90.min);
    expect(result30.max).toBe(result90.max);
    expect(result30.usagePeriod).toBe(30);
    expect(result90.usagePeriod).toBe(90);
  });

  it("rounds final amounts to nearest integer", () => {
    const result = calculateRate({
      experience: "intermediate",
      numberOfVideos: 3,
      paidAdUse: true,
      usagePeriod: 60,
      categoryExclusivity: true,
    });

    // Base: 5000-15000
    // × 3 videos: 15000-45000
    // After paid ad: 15000 * 1.5 = 22500, 45000 * 2.0 = 90000
    // After exclusivity: 22500 * 1.5 = 33750, 90000 * 2.0 = 180000
    expect(result.min).toBe(33750);
    expect(result.max).toBe(180000);
    expect(Number.isInteger(result.min)).toBe(true);
    expect(Number.isInteger(result.max)).toBe(true);
  });

  it("includes breakdown with intermediate steps", () => {
    const result = calculateRate({
      experience: "beginner",
      numberOfVideos: 2,
      paidAdUse: true,
      usagePeriod: 30,
      categoryExclusivity: false,
    });

    expect(result.breakdown.baseMin).toBe(3000); // 1500 * 2
    expect(result.breakdown.baseMax).toBe(10000); // 5000 * 2
    expect(result.breakdown.afterPaidAdMin).toBe(4500); // 3000 * 1.5
    expect(result.breakdown.afterPaidAdMax).toBe(20000); // 10000 * 2
    expect(result.breakdown.finalMin).toBe(4500);
    expect(result.breakdown.finalMax).toBe(20000);
  });
});

describe("formatINR", () => {
  it("formats numbers with Indian locale and rupee symbol", () => {
    expect(formatINR(1500)).toBe("₹1,500");
    expect(formatINR(10000)).toBe("₹10,000");
    expect(formatINR(100000)).toBe("₹1,00,000");
    expect(formatINR(1000000)).toBe("₹10,00,000");
  });

  it("handles zero", () => {
    expect(formatINR(0)).toBe("₹0");
  });

  it("handles large numbers", () => {
    expect(formatINR(5000000)).toBe("₹50,00,000");
  });
});
