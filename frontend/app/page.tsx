"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Instagram, Plus } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { Avatar } from "@/components/ui/avatar";
import { apiFetch, buildUrl, publicFileUrl } from "@/lib/api/client";
import type { CreatorList } from "@/lib/api/types";
import { formatDisplayText } from "@/lib/format-text";

const PUBLIC_CREATORS_URL = "/api/public-creators";

const faqs = [
  ["Is it free for creators?", "Joining Collably and creating a profile is free for creators."],
  ["Do I need a big following?", "No. Small and growing creators can apply for the right fit."],
  ["Is it paid or barter?", "Each collaboration sets its own terms: paid, barter, or a mix."],
  ["Is Collably new?", "Yes. We are opening the platform for our first skincare and beauty collaborations."],
];

export default function HomePage() {
  const creatorQuery = useQuery({
    queryKey: ["homepage", "public-creators"],
    queryFn: () =>
      apiFetch<CreatorList>(
        new URL(PUBLIC_CREATORS_URL, window.location.origin).toString(),
      ),
    staleTime: 60_000,
  });
  const publicCreators = creatorQuery.data?.items ?? [];
  const featuredCreator = publicCreators[0];
  const creatorName = featuredCreator?.display_name?.trim() || "Creator";
  const creatorInitial =
    creatorName.split(/\s+/).map((part) => part[0]?.toUpperCase()).join("").slice(0, 2) ||
    "C";

  return (
    <main className="overflow-hidden bg-[#fbf8f3] text-[#252b25]">
      <header className="border-b border-[#e5e3dc] bg-[#fbfaf7]">
        <div className="mx-auto flex h-[70px] max-w-[1280px] items-center justify-between px-5 sm:px-8">
          <Link href="/" className="font-display text-xl font-bold text-[#255a43]">Collably</Link>
          <nav className="hidden items-center gap-8 text-sm font-semibold text-[#4d5650] md:flex" aria-label="Main navigation">
            <a href="#how-it-works" className="hover:text-[#255a43]">How it works</a>
            <a href="#creators" className="hover:text-[#255a43]">Creators &amp; brands</a>
            <Link href="/free" className="hover:text-[#255a43]">Free tools</Link>
            <a href="#faq" className="hover:text-[#255a43]">FAQ</a>
          </nav>
          <Link href="/sign-up" className="rounded-md bg-[#214e3d] px-4 py-2 text-sm font-semibold text-white hover:bg-[#173a2e]">
            Join free as a creator
          </Link>
        </div>
      </header>

      <section className="mx-auto grid min-h-[470px] max-w-[1280px] items-center gap-10 px-5 py-14 sm:px-8 lg:grid-cols-[1fr_0.9fr] lg:py-16">
        <div>
          <p className="mb-6 w-fit rounded-full bg-[#e7efe5] px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-[#2d6048]">
            Skincare &amp; beauty collabs · India
          </p>
          <h1 className="max-w-[620px] font-display text-[44px] font-black leading-[0.98] tracking-[-0.055em] sm:text-[58px] lg:text-[64px]">
            Small brands.<br />
            <span className="text-[#245b43]">Small creators.</span><br />
            One clear deal.
          </h1>
          <p className="mt-6 max-w-[500px] text-base leading-7 text-[#697078]">
            Collably is new. We are signing up our first skincare and beauty creators and brands.
          </p>
          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <Link href="/sign-up" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-[#214e3d] px-5 text-sm font-bold text-white hover:bg-[#173a2e]">
              I&apos;m a creator <ArrowRight size={16} />
            </Link>
            <Link href="/sign-up" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg border border-[#b8c1b8] bg-white px-5 text-sm font-bold text-[#214e3d] hover:bg-[#f4f7f2]">
              I&apos;m a brand <ArrowRight size={16} />
            </Link>
          </div>
          <p className="mt-4 text-xs text-[#697078]">Creator profiles are free</p>
        </div>

        <div className="relative mx-auto h-[360px] w-full max-w-[480px] sm:h-[390px]">
          <div className="absolute left-[5%] top-6 h-[300px] w-[58%] overflow-hidden rounded-[52px] bg-[#eadfd2] sm:h-[330px]">
            <Image
              src="/images/hero-creator-left.png"
              alt="Beauty creator portrait"
              width={400}
              height={660}
              className="h-full w-full object-cover object-center"
              priority
            />
          </div>
          <div className="absolute right-0 top-14 h-[220px] w-[38%] rotate-[-2deg] overflow-hidden rounded-[30px] border-[7px] border-white bg-[#e4d8c8] shadow-[0_16px_30px_rgba(43,27,34,0.12)] sm:h-[250px]">
            <Image
              src="/images/hero-creator-right.png"
              alt="Beauty creator portrait"
              width={280}
              height={440}
              className="h-full w-full object-cover object-center"
              priority
            />
          </div>
          <div className="absolute bottom-0 left-[17%] rounded-2xl border border-[#ece2d9] bg-white px-4 py-3 shadow-[0_14px_30px_rgba(43,27,34,0.12)]">
            <p className="text-[9px] font-bold uppercase tracking-[0.15em] text-[#8a6e55]">Example collaboration</p>
            <p className="mt-1 text-sm font-bold">Sunscreen launch</p>
            <p className="mt-1 text-xs text-[#747b76]">1 Reel + 2 stories · 10 days · payment agreed first</p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1280px] px-5 pb-16 sm:px-8">
        <div className="grid gap-5 md:grid-cols-2">
          <article className="group relative min-h-[280px] overflow-hidden rounded-[20px] bg-[#dfece3] p-6 shadow-lg transition-all duration-300 hover:shadow-2xl sm:p-8">
            <div className="relative z-10 max-w-[58%]">
              <p className="text-xs font-bold uppercase tracking-[0.08em] text-[#3d7660]">🧴 Skincare</p>
              <h2 className="mt-3 font-display text-3xl font-bold">Skincare creators</h2>
              <p className="mt-3 text-sm leading-6 text-[#5f6d65]">Routines, sunscreen tests and honest reviews.</p>
            <Link href="/sign-up" className="mt-6 inline-flex rounded-lg border border-[#b9c8bc] bg-white px-4 py-2.5 text-sm font-bold text-[#234d3e] shadow-sm transition-all hover:scale-105 hover:shadow-md">
              Join as a creator <ArrowRight className="ml-2 inline" size={14} />
            </Link>
            </div>
            <div className="absolute inset-y-0 right-0 w-[42%] max-w-[200px] transition-transform duration-300 group-hover:scale-105">
              <Image 
                src="/images/skincare-creator.png" 
                alt="Skincare creator" 
                width={400} 
                height={900} 
                className="h-full w-full object-contain object-bottom drop-shadow-2xl" 
                style={{
                  filter: 'drop-shadow(0 25px 50px rgba(0, 0, 0, 0.15))'
                }}
              />
            </div>
          </article>
          <article className="group relative min-h-[280px] overflow-hidden rounded-[20px] bg-[#f4d9d6] p-6 shadow-lg transition-all duration-300 hover:shadow-2xl sm:p-8">
            <div className="relative z-10 max-w-[58%]">
              <p className="text-xs font-bold uppercase tracking-[0.08em] text-[#9a4f58]">💄 Beauty</p>
              <h2 className="mt-3 font-display text-3xl font-bold">Beauty creators</h2>
              <p className="mt-3 text-sm leading-6 text-[#6e6264]">Makeup, haircare and get-ready-with-me videos.</p>
            <Link href="/sign-up" className="mt-6 inline-flex rounded-lg border border-[#dec1c0] bg-white px-4 py-2.5 text-sm font-bold text-[#234d3e] shadow-sm transition-all hover:scale-105 hover:shadow-md">
              Join as a creator <ArrowRight className="ml-2 inline" size={14} />
            </Link>
            </div>
            <div className="absolute inset-y-0 right-0 w-[42%] max-w-[200px] transition-transform duration-300 group-hover:scale-105">
              <Image 
                src="/images/beauty-creator.png" 
                alt="Beauty creator" 
                width={400} 
                height={900} 
                className="h-full w-full object-contain object-bottom drop-shadow-2xl" 
                style={{
                  filter: 'drop-shadow(0 25px 50px rgba(0, 0, 0, 0.15))'
                }}
              />
            </div>
          </article>
        </div>
      </section>

      <section id="creators" className="mx-auto max-w-[1280px] px-5 pb-16 sm:px-8">
        <h2 className="font-display text-3xl font-bold">Creators on Collably <span aria-hidden="true">👋</span></h2>
        <p className="mt-2 text-sm text-[#697078]">Public Collably creator profiles.</p>
        <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {creatorQuery.isLoading ? (
            <p className="col-span-full text-sm text-[#697078]">Loading public Collably creators…</p>
          ) : creatorQuery.isError ? (
            <div className="col-span-full text-sm text-[#697078]" role="alert">
              <p>Couldn&apos;t load Collably creator profiles.</p>
              <button type="button" className="mt-2 font-semibold text-[#23533f] underline" onClick={() => void creatorQuery.refetch()}>
                Try again
              </button>
            </div>
          ) : publicCreators.length ? (
            publicCreators.map((creator) => {
              const name = creator.display_name?.trim() || "Creator";
              const initials =
                name.split(/\s+/).slice(0, 2).map((part) => part[0]?.toUpperCase()).join("") || "C";
              const instagram = creator.social_handles.find(
                (social) => social.platform.toLowerCase() === "instagram",
              );
              const handle = instagram?.handle.replace(/^@+/, "");
              const followerCount =
                typeof instagram?.follower_count === "number"
                  ? instagram.follower_count
                  : null;

              return (
                <article key={creator.id} className="overflow-hidden rounded-[18px] border border-[#e5e1d8] bg-white">
                  <div className="aspect-[5/6] overflow-hidden bg-[#eef0e8]">
                    <Avatar
                      initials={initials}
                      imageUrl={
                        creator.avatar_file_id
                          ? publicFileUrl(creator.avatar_file_id)
                          : null
                      }
                      alt={`${name} profile photo`}
                      className="h-full w-full rounded-none border-0 text-4xl ring-0"
                    />
                  </div>
                  <div className="p-3">
                    <h3 className="truncate text-sm font-bold">{name}</h3>
                    <p className="mt-1 line-clamp-2 min-h-9 text-xs leading-4 text-[#697078]">
                      {creator.niches.length
                        ? creator.niches.map(formatDisplayText).join(", ")
                        : "Collably creator"}
                    </p>
                    {handle ? (
                      <a
                        href={`https://www.instagram.com/${encodeURIComponent(handle)}`}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-[#23533f]"
                        aria-label={`View ${name} on Instagram`}
                      >
                        <Instagram size={13} /> @{handle}
                      </a>
                    ) : (
                      <Link
                        href={`/creators/${creator.id}`}
                        className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-[#23533f]"
                      >
                        View profile
                      </Link>
                    )}
                    <p className="mt-2 text-xs text-[#697078]">
                      {followerCount === null
                        ? "Follower count not provided"
                        : `${followerCount.toLocaleString("en-IN")} followers`}
                    </p>
                  </div>
                </article>
              );
            })
          ) : (
            <p className="col-span-full text-sm text-[#697078]">
              No public Collably creator profiles yet.
            </p>
          )}
          <Link href="/sign-up" className="flex min-h-[240px] flex-col overflow-hidden rounded-[18px] border border-[#e5e1d8] bg-[#f8f8f4] sm:min-h-[280px]">
            <div className="grid flex-1 place-items-center bg-[#eaf0e9]"><Plus size={32} className="text-[#25604a]" /></div>
            <div className="p-3"><p className="text-sm font-bold">Your profile</p><p className="mt-1 text-xs text-[#697078]">Skincare or beauty UGC</p></div>
          </Link>
        </div>
      </section>

      <section className="mx-auto grid max-w-[1280px] gap-5 px-5 pb-16 sm:px-8 md:grid-cols-2">
        <article className="rounded-[18px] bg-[#f0ede5] p-7">
          <p className="text-xs font-bold uppercase tracking-[0.08em]">Creators</p>
          <h2 className="mt-3 font-display text-2xl font-bold">You make skincare or beauty content</h2>
          <p className="mt-3 max-w-md text-sm leading-6 text-[#697078]">Small following is fine to apply. Show your work and say if you want paid or barter.</p>
          <Link href="/sign-up" className="mt-5 inline-flex items-center rounded-lg border border-[#ddd5c8] bg-white px-4 py-2.5 text-sm font-bold">Create my profile <ArrowRight className="ml-2" size={14} /></Link>
        </article>
        <article className="rounded-[18px] bg-[#efdeda] p-7">
          <p className="text-xs font-bold uppercase tracking-[0.08em]">Brands</p>
          <h2 className="mt-3 font-display text-2xl font-bold">You sell skincare or beauty products</h2>
          <p className="mt-3 max-w-md text-sm leading-6 text-[#697078]">Tell us about your product and the content you need. Start with one small campaign.</p>
          <Link href="/sign-up" className="mt-5 inline-flex items-center rounded-lg border border-[#dec7c3] bg-white px-4 py-2.5 text-sm font-bold">Create a brand profile <ArrowRight className="ml-2" size={14} /></Link>
        </article>
      </section>

      <section id="how-it-works" className="mx-auto max-w-[1280px] px-5 py-8 sm:px-8">
        <h2 className="font-display text-3xl font-bold">How it works <span aria-hidden="true">🤝</span></h2>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {[
            ["Make a profile", "Say who you are, what you create or sell, and what you are looking for."],
            ["Find a fit", "We match matching creators and brands by hand."],
            ["Agree in writing", "Post the scope, deliverables and payment terms before work begins."],
          ].map(([title, text], index) => (
            <article key={title} className="rounded-[18px] border border-[#dfe4d9] bg-white p-6">
              <span className="grid h-9 w-9 place-items-center rounded-full bg-[#255c45] text-sm font-bold text-white">{index + 1}</span>
              <h3 className="mt-5 font-display text-lg font-bold">{title}</h3>
              <p className="mt-2 text-sm leading-6 text-[#697078]">{text}</p>
            </article>
          ))}
        </div>
      </section>

      <section id="faq" className="mx-auto max-w-[1280px] px-5 py-16 sm:px-8">
        <h2 className="text-center font-display text-3xl font-bold">Questions <span aria-hidden="true">🤔</span></h2>
        <div className="mx-auto mt-8 max-w-[820px] divide-y divide-[#ece7df]">
          {faqs.map(([question, answer]) => (
            <details key={question} className="group border-b border-[#ece7df] bg-[#fff] px-5 py-4">
              <summary className="cursor-pointer list-none text-sm font-bold">
                <span className="mr-2 text-[#697078] group-open:hidden">▶</span>
                <span className="mr-2 hidden text-[#697078] group-open:inline">▼</span>
                {question}
              </summary>
              <p className="mt-3 pl-5 text-sm leading-6 text-[#697078]">{answer}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="bg-[#164a3a] px-5 py-12 text-center text-white">
        <h2 className="font-display text-3xl font-bold">Be one of the first. <span aria-hidden="true">💚</span></h2>
        <p className="mt-3 text-sm text-[#dce7df]">Tell us what you make or sell. We are still building Collably.</p>
        <Link href="/sign-up" className="mt-6 inline-flex items-center rounded-lg bg-white px-5 py-3 text-sm font-bold text-[#244a3a]">Get started <ArrowRight className="ml-2" size={14} /></Link>
      </section>

      <footer className="bg-[#1d2f29] text-white">
        <div className="mx-auto flex max-w-[1280px] flex-col gap-3 px-5 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <div><p className="font-display text-lg font-bold">Collably</p><p className="mt-1 text-xs text-[#aebbb5]">Better beauty collaborations, made simpler.</p></div>
          <a href="https://www.instagram.com/collably.marketplace" target="_blank" rel="noreferrer" className="text-xs text-[#dce5df] underline underline-offset-4">Instagram: @collably.marketplace</a>
        </div>
      </footer>
    </main>
  );
}
