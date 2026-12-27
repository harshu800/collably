"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, ArrowLeft } from "lucide-react";
import { calculateRate, formatINR, type RateCalculationInput } from "@/lib/calculate-rate";
import { RATE_CONFIG, type ExperienceLevel } from "@/lib/rate-calculator-config";

export default function RateCalculatorPage() {
  const [experience, setExperience] = useState<ExperienceLevel>("beginner");
  const [numberOfVideos, setNumberOfVideos] = useState(1);
  const [paidAdUse, setPaidAdUse] = useState(false);
  const [usagePeriod, setUsagePeriod] = useState(30);
  const [categoryExclusivity, setCategoryExclusivity] = useState(false);

  const input: RateCalculationInput = {
    experience,
    numberOfVideos,
    paidAdUse,
    usagePeriod,
    categoryExclusivity,
  };

  const result = calculateRate(input);

  return (
    <main className="min-h-screen bg-[#fbf8f3]">
      {/* Header */}
      <header className="border-b border-[#e5e3dc] bg-[#fbfaf7]">
        <div className="mx-auto flex h-[70px] max-w-[1280px] items-center justify-between px-5 sm:px-8">
          <Link href="/" className="font-display text-xl font-bold text-[#255a43]">
            Collably
          </Link>
          <nav className="flex items-center gap-6 text-sm font-semibold text-[#4d5650]">
            <Link href="/free" className="text-[#255a43]">
              Free tools
            </Link>
            <Link href="/sign-up" className="rounded-md bg-[#214e3d] px-4 py-2 text-white hover:bg-[#173a2e]">
              Join free
            </Link>
          </nav>
        </div>
      </header>

      <div className="mx-auto max-w-[800px] px-5 py-12 sm:px-8">
        {/* Back Link */}
        <Link href="/free" className="inline-flex items-center text-sm font-semibold text-[#255a43] hover:underline">
          <ArrowLeft className="mr-1 h-4 w-4" />
          Back to free tools
        </Link>

        {/* Title */}
        <h1 className="mt-6 font-display text-3xl font-bold sm:text-4xl">
          UGC Rate Calculator
        </h1>
        <p className="mt-3 text-sm text-[#697078]">
          Get a rough estimate for your UGC video rates. All fields are required.
        </p>

        <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_380px]">
          {/* Form */}
          <div className="space-y-6">
            {/* Experience Level */}
            <div>
              <label className="block text-sm font-semibold text-[#252b25]">
                Experience level
              </label>
              <div className="mt-2 space-y-2">
                {Object.entries(RATE_CONFIG.experience).map(([key, value]) => (
                  <label
                    key={key}
                    className="flex items-center gap-3 rounded-lg border border-[#e5e1d8] bg-white p-4 cursor-pointer transition-all hover:border-[#255a43] has-[:checked]:border-[#255a43] has-[:checked]:bg-[#e7efe5]/30"
                  >
                    <input
                      type="radio"
                      name="experience"
                      value={key}
                      checked={experience === key}
                      onChange={(e) => setExperience(e.target.value as ExperienceLevel)}
                      className="h-4 w-4 accent-[#255a43]"
                    />
                    <span className="text-sm font-medium">{value.label}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Number of Videos */}
            <div>
              <label htmlFor="videos" className="block text-sm font-semibold text-[#252b25]">
                Number of videos
              </label>
              <input
                id="videos"
                type="number"
                min="1"
                max="50"
                value={numberOfVideos}
                onChange={(e) => setNumberOfVideos(Math.max(1, parseInt(e.target.value) || 1))}
                className="mt-2 w-full rounded-lg border border-[#e5e1d8] bg-white px-4 py-3 text-sm focus:border-[#255a43] focus:outline-none focus:ring-2 focus:ring-[#255a43]/20"
              />
            </div>

            {/* Paid Ad Use */}
            <div>
              <label className="block text-sm font-semibold text-[#252b25]">
                Will the brand use it in paid ads?
              </label>
              <div className="mt-2 flex gap-3">
                <label className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-[#e5e1d8] bg-white p-4 cursor-pointer transition-all hover:border-[#255a43] has-[:checked]:border-[#255a43] has-[:checked]:bg-[#e7efe5]/30">
                  <input
                    type="radio"
                    name="paidAd"
                    checked={paidAdUse === true}
                    onChange={() => setPaidAdUse(true)}
                    className="h-4 w-4 accent-[#255a43]"
                  />
                  <span className="text-sm font-medium">Yes</span>
                </label>
                <label className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-[#e5e1d8] bg-white p-4 cursor-pointer transition-all hover:border-[#255a43] has-[:checked]:border-[#255a43] has-[:checked]:bg-[#e7efe5]/30">
                  <input
                    type="radio"
                    name="paidAd"
                    checked={paidAdUse === false}
                    onChange={() => setPaidAdUse(false)}
                    className="h-4 w-4 accent-[#255a43]"
                  />
                  <span className="text-sm font-medium">No</span>
                </label>
              </div>
            </div>

            {/* Usage Period */}
            <div>
              <label htmlFor="period" className="block text-sm font-semibold text-[#252b25]">
                Usage period
              </label>
              <select
                id="period"
                value={usagePeriod}
                onChange={(e) => setUsagePeriod(parseInt(e.target.value))}
                className="mt-2 w-full rounded-lg border border-[#e5e1d8] bg-white px-4 py-3 text-sm focus:border-[#255a43] focus:outline-none focus:ring-2 focus:ring-[#255a43]/20"
              >
                {RATE_CONFIG.usagePeriods.map((period) => (
                  <option key={period.value} value={period.value}>
                    {period.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Category Exclusivity */}
            <div>
              <label className="block text-sm font-semibold text-[#252b25]">
                Category exclusivity
                <span className="ml-1 text-xs font-normal text-[#697078]">
                  (you won&apos;t work with their competitors)
                </span>
              </label>
              <div className="mt-2 flex gap-3">
                <label className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-[#e5e1d8] bg-white p-4 cursor-pointer transition-all hover:border-[#255a43] has-[:checked]:border-[#255a43] has-[:checked]:bg-[#e7efe5]/30">
                  <input
                    type="radio"
                    name="exclusivity"
                    checked={categoryExclusivity === true}
                    onChange={() => setCategoryExclusivity(true)}
                    className="h-4 w-4 accent-[#255a43]"
                  />
                  <span className="text-sm font-medium">Yes</span>
                </label>
                <label className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-[#e5e1d8] bg-white p-4 cursor-pointer transition-all hover:border-[#255a43] has-[:checked]:border-[#255a43] has-[:checked]:bg-[#e7efe5]/30">
                  <input
                    type="radio"
                    name="exclusivity"
                    checked={categoryExclusivity === false}
                    onChange={() => setCategoryExclusivity(false)}
                    className="h-4 w-4 accent-[#255a43]"
                  />
                  <span className="text-sm font-medium">No</span>
                </label>
              </div>
            </div>
          </div>

          {/* Result Card */}
          <div className="lg:sticky lg:top-8 lg:self-start">
            <div className="rounded-[20px] border border-[#e5e1d8] bg-white p-6">
              <h2 className="text-sm font-semibold text-[#697078]">Your estimated rate</h2>
              <div className="mt-4 font-display text-3xl font-bold text-[#255a43]">
                {formatINR(result.min)} – {formatINR(result.max)}
              </div>
              <p className="mt-2 text-xs text-[#697078]">
                For {numberOfVideos} video{numberOfVideos !== 1 ? "s" : ""}, {usagePeriod} days
              </p>

              {usagePeriod > 30 && (
                <div className="mt-4 rounded-lg bg-[#f4d9d6]/30 p-3 text-xs text-[#697078]">
                  💡 Longer usage periods should cost more. Consider negotiating a higher rate.
                </div>
              )}

              <div className="mt-6 rounded-lg bg-[#fbf8f3] p-4 text-xs leading-relaxed text-[#697078]">
                <strong className="font-semibold text-[#252b25]">Important:</strong> This is a rough estimate, not a market rate. Your actual rate depends on your portfolio, niche, and what the brand is willing to pay.
              </div>
            </div>
          </div>
        </div>

        {/* CTA */}
        <div className="mt-12 rounded-[20px] border border-[#e5e1d8] bg-[#e7efe5] p-8 text-center">
          <h2 className="font-display text-xl font-bold sm:text-2xl">
            Want brands to find you?
          </h2>
          <p className="mt-2 text-sm text-[#697078]">
            Create your free creator profile on Collably.
          </p>
          <Link
            href="/sign-up"
            className="mt-4 inline-flex items-center rounded-lg bg-[#214e3d] px-6 py-3 text-sm font-semibold text-white hover:bg-[#173a2e]"
          >
            Create free profile <ArrowRight className="ml-2 h-4 w-4" />
          </Link>
        </div>
      </div>
    </main>
  );
}
