import Link from "next/link";
import { Calculator, FileText, ArrowRight } from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Free Tools for Creators | Collably",
  description: "Free tools for UGC creators: rate calculator and pitch templates to help you work with brands.",
};

export default function FreeToolsPage() {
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

      {/* Hero */}
      <section className="mx-auto max-w-[1280px] px-5 py-16 sm:px-8">
        <h1 className="font-display text-4xl font-bold leading-tight sm:text-5xl">
          Free tools for creators
        </h1>
        <p className="mt-4 max-w-[600px] text-lg text-[#697078]">
          Two simple tools to help you work with brands. No signup needed.
        </p>
      </section>

      {/* Tools Grid */}
      <section className="mx-auto max-w-[1280px] px-5 pb-16 sm:px-8">
        <div className="grid gap-6 md:grid-cols-2">
          {/* Rate Calculator */}
          <Link
            href="/free/rate-calculator"
            className="group relative overflow-hidden rounded-[20px] border border-[#e5e1d8] bg-white p-8 transition-all hover:shadow-lg"
          >
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[#e7efe5]">
              <Calculator className="h-6 w-6 text-[#255a43]" />
            </div>
            <h2 className="font-display text-2xl font-bold">Rate Calculator</h2>
            <p className="mt-3 text-sm leading-6 text-[#697078]">
              Calculate your UGC video rate based on experience, ad use, exclusivity, and usage period.
            </p>
            <div className="mt-6 flex items-center text-sm font-semibold text-[#255a43] group-hover:gap-2 transition-all">
              Try it <ArrowRight className="ml-1 h-4 w-4" />
            </div>
          </Link>

          {/* Pitch Templates */}
          <Link
            href="/free/pitch-templates"
            className="group relative overflow-hidden rounded-[20px] border border-[#e5e1d8] bg-white p-8 transition-all hover:shadow-lg"
          >
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[#f4d9d6]">
              <FileText className="h-6 w-6 text-[#9a4f58]" />
            </div>
            <h2 className="font-display text-2xl font-bold">Pitch Templates</h2>
            <p className="mt-3 text-sm leading-6 text-[#697078]">
              Ready-to-use email and DM templates to pitch brands. Fill in your details and copy.
            </p>
            <div className="mt-6 flex items-center text-sm font-semibold text-[#255a43] group-hover:gap-2 transition-all">
              Try it <ArrowRight className="ml-1 h-4 w-4" />
            </div>
          </Link>
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-[1280px] px-5 pb-20 sm:px-8">
        <div className="rounded-[20px] bg-[#e7efe5] p-8 text-center sm:p-12">
          <h2 className="font-display text-2xl font-bold sm:text-3xl">
            Want brands to find you?
          </h2>
          <p className="mt-3 text-sm text-[#697078]">
            Create your free creator profile and get matched with skincare and beauty brands.
          </p>
          <Link
            href="/sign-up"
            className="mt-6 inline-flex items-center rounded-lg bg-[#214e3d] px-6 py-3 text-sm font-semibold text-white hover:bg-[#173a2e]"
          >
            Create free profile <ArrowRight className="ml-2 h-4 w-4" />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[#e5e3dc] bg-[#fbfaf7] py-8">
        <div className="mx-auto max-w-[1280px] px-5 text-center text-sm text-[#697078] sm:px-8">
          <Link href="/" className="font-semibold text-[#255a43] hover:underline">
            Collably
          </Link>
          {" · "}
          Better beauty collaborations, made simpler.
        </div>
      </footer>
    </main>
  );
}
