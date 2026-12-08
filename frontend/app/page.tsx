"use client";

import Link from "next/link";
import { ArrowRight, Handshake, Search, ShieldCheck } from "lucide-react";

export default function HomePage() {
  return (
    <main className="mx-auto max-w-6xl px-5 py-16 sm:px-8">
      <section className="rounded-[32px] border border-[#E4E7DE] bg-white px-6 py-14 text-center shadow-[0_16px_40px_rgba(52,75,53,0.08)] sm:px-12">
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#7A5C68]">Collably</p>
        <h1 className="mx-auto mt-4 max-w-3xl font-display text-4xl font-bold leading-tight text-[#252B25] sm:text-6xl">
          Connect brands and creators for meaningful collaborations.
        </h1>
        <p className="mx-auto mt-5 max-w-2xl text-base leading-7 text-slate-600 sm:text-lg">
          Discover creators, manage agreements, track deliverables, and keep collaboration progress in one place.
        </p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link href="/sign-up" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#9A4D32] px-5 text-sm font-semibold text-white">
            Get started <ArrowRight size={16} aria-hidden="true" />
          </Link>
          <Link href="/creators" className="inline-flex min-h-12 items-center justify-center rounded-xl border border-[#DDE1D6] px-5 text-sm font-semibold text-[#293D2A]">
            Browse creators
          </Link>
        </div>
      </section>

      <section className="mt-8 grid gap-4 md:grid-cols-3">
        {[
          { icon: Search, title: "Discover", text: "Find creators and brands that fit your goals." },
          { icon: Handshake, title: "Collaborate", text: "Agree on scope, deliverables, timelines, and funding." },
          { icon: ShieldCheck, title: "Stay protected", text: "Keep signatures, payments, and progress organized." },
        ].map(({ icon: Icon, title, text }) => (
          <article key={title} className="rounded-3xl border border-[#E4E7DE] bg-white p-6">
            <Icon className="text-[#9A4D32]" size={22} aria-hidden="true" />
            <h2 className="mt-4 font-display text-xl font-semibold text-[#252B25]">{title}</h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">{text}</p>
          </article>
        ))}
      </section>
    </main>
  );
}
