import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Instagram, Plus } from "lucide-react";
import { creators } from "@/data/creators";

const faqs = [
  ["Is it free for creators?", "Joining Collably and creating a profile is free for creators."],
  ["Do I need a big following?", "No. Small and growing creators can apply for the right fit."],
  ["Is it paid or barter?", "Each collaboration sets its own terms: paid, barter, or a mix."],
  ["Is Collably new?", "Yes. We are opening the platform for our first skincare and beauty collaborations."],
];

export default function HomePage() {
  return (
    <main className="overflow-hidden bg-[#fbf8f3] text-[#252b25]">
      <header className="border-b border-[#e5e3dc] bg-[#fbfaf7]">
        <div className="mx-auto flex h-[70px] max-w-[1280px] items-center justify-between px-5 sm:px-8">
          <Link href="/" className="font-display text-xl font-bold text-[#255a43]">Collably</Link>
          <nav className="hidden items-center gap-8 text-sm font-semibold text-[#4d5650] md:flex" aria-label="Main navigation">
            <Link href="#how-it-works" className="hover:text-[#255a43]">How it works</Link>
            <Link href="#creators" className="hover:text-[#255a43]">Creators &amp; brands</Link>
            <Link href="#faq" className="hover:text-[#255a43]">FAQ</Link>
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
            <div
              className="h-full w-full"
              style={{
                backgroundImage: "url('/images/hero-creators.png')",
                backgroundPosition: "0% 50%",
                backgroundSize: "200% 100%",
                backgroundRepeat: "no-repeat",
              }}
              role="img"
              aria-label="Portrait of a creator"
            />
          </div>
          <div className="absolute right-0 top-14 h-[220px] w-[38%] rotate-[-2deg] overflow-hidden rounded-[30px] border-[7px] border-white bg-[#e4d8c8] shadow-[0_16px_30px_rgba(43,27,34,0.12)] sm:h-[250px]">
            <div
              className="h-full w-full"
              style={{
                backgroundImage: "url('/images/hero-creators.png')",
                backgroundPosition: "100% 50%",
                backgroundSize: "200% 100%",
                backgroundRepeat: "no-repeat",
              }}
              role="img"
              aria-label="Portrait of a creator"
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
          <article className="relative min-h-[220px] overflow-hidden rounded-[20px] bg-[#dfece3] p-6 sm:p-8">
            <p className="text-xs font-bold uppercase tracking-[0.08em] text-[#3d7660]">🧴 Skincare</p>
            <h2 className="mt-3 font-display text-3xl font-bold">Skincare creators</h2>
            <p className="mt-3 max-w-[280px] text-sm leading-6 text-[#5f6d65]">Routines, sunscreen tests and honest reviews.</p>
            <Link href="/sign-up" className="mt-6 inline-flex rounded-lg border border-[#b9c8bc] bg-white px-4 py-2.5 text-sm font-bold text-[#234d3e]">
              Join as a creator <ArrowRight className="ml-2 inline" size={14} />
            </Link>
            <div className="absolute bottom-[-30px] right-[-10px] h-[190px] w-[170px] rounded-t-[55px] bg-[#c9d6c8] opacity-80" />
          </article>
          <article className="relative min-h-[220px] overflow-hidden rounded-[20px] bg-[#f4d9d6] p-6 sm:p-8">
            <p className="text-xs font-bold uppercase tracking-[0.08em] text-[#9a4f58]">💄 Beauty</p>
            <h2 className="mt-3 font-display text-3xl font-bold">Beauty creators</h2>
            <p className="mt-3 max-w-[280px] text-sm leading-6 text-[#6e6264]">Makeup, haircare and get-ready-with-me videos.</p>
            <Link href="/sign-up" className="mt-6 inline-flex rounded-lg border border-[#dec1c0] bg-white px-4 py-2.5 text-sm font-bold text-[#234d3e]">
              Join as a creator <ArrowRight className="ml-2 inline" size={14} />
            </Link>
            <div className="absolute bottom-[-35px] right-[-5px] h-[190px] w-[170px] rounded-t-[55px] bg-[#efcbc6] opacity-90" />
          </article>
        </div>
      </section>

      <section id="creators" className="mx-auto max-w-[1280px] px-5 pb-16 sm:px-8">
        <h2 className="font-display text-3xl font-bold">Our first creators <span aria-hidden="true">👋</span></h2>
        <p className="mt-2 text-sm text-[#697078]">Meet the creators opening the Collably community.</p>
        <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {creators.map((creator) => (
            <article key={creator.instagramHandle} className="overflow-hidden rounded-[18px] border border-[#e5e1d8] bg-white">
              <div className="aspect-[5/6] overflow-hidden bg-[#eef0e8]">
                <Image src={creator.photo} alt="" width={600} height={720} className="h-full w-full object-cover" />
              </div>
              <div className="p-3">
                <h3 className="truncate text-sm font-bold">{creator.name}</h3>
                <p className="mt-1 line-clamp-2 min-h-9 text-xs leading-4 text-[#697078]">{creator.niche}</p>
                <a
                  href={`https://www.instagram.com/${creator.instagramHandle.replace(/^@/, "")}`}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-[#23533f]"
                  aria-label={`View ${creator.name} on Instagram`}
                >
                  <Instagram size={13} /> @{creator.instagramHandle.replace(/^@/, "")}
                </a>
              </div>
            </article>
          ))}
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
