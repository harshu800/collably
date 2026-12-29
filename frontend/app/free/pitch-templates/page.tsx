"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, ArrowLeft, Copy, Check } from "lucide-react";

type TemplateType = "email" | "followup" | "dm";

export default function PitchTemplatesPage() {
  const [copiedTemplate, setCopiedTemplate] = useState<TemplateType | null>(null);
  
  // Form state
  const [creatorName, setCreatorName] = useState("");
  const [brandName, setBrandName] = useState("");
  const [contactName, setContactName] = useState("");
  const [product, setProduct] = useState("");
  const [likedThing, setLikedThing] = useState("");
  const [videoIdea, setVideoIdea] = useState("");
  const [secondIdea, setSecondIdea] = useState("");
  const [portfolioLink, setPortfolioLink] = useState("");

  const copyTemplate = async (type: TemplateType, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedTemplate(type);
      setTimeout(() => setCopiedTemplate(null), 2000);
    } catch (err) {
      console.error("Failed to copy:", err);
    }
  };

  // Template generators
  const emailTemplate = `Subject: UGC videos for ${brandName || "[Brand]"}

Hi ${contactName || "[Name]"},

I use ${product || "[product]"} and like ${likedThing || "[one specific thing]"}.

I make short videos that brands can post or run as ads. For ${product || "[product]"}, I'd show ${videoIdea || "[video idea]"}.

Here are my samples: ${portfolioLink || "[link]"}

Would you like to see a draft idea?

${creatorName || "[Your name]"}`;

  const followUpTemplate = `Hi ${contactName || "[Name]"}, one more idea for ${product || "[product]"}: ${secondIdea || "[second idea]"}. Is this something you're looking for?`;

  const dmTemplate = `Hi, I make UGC videos and have an idea for ${product || "[product]"}. Who handles creator work, and what's their email?`;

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

      <div className="mx-auto max-w-[1000px] px-5 py-12 sm:px-8">
        {/* Back Link */}
        <Link href="/free" className="inline-flex items-center text-sm font-semibold text-[#255a43] hover:underline">
          <ArrowLeft className="mr-1 h-4 w-4" />
          Back to free tools
        </Link>

        {/* Title */}
        <h1 className="mt-6 font-display text-3xl font-bold sm:text-4xl">
          Pitch Templates
        </h1>
        <p className="mt-3 text-sm text-[#697078]">
          Fill in your details to personalize the templates, then copy and send.
        </p>

        {/* Form Section */}
        <div className="mt-8 rounded-[20px] border border-[#e5e1d8] bg-white p-6 sm:p-8">
          <h2 className="text-lg font-semibold">Your details</h2>
          <div className="mt-6 grid gap-6 sm:grid-cols-2">
            <div>
              <label htmlFor="creatorName" className="block text-sm font-medium text-[#252b25]">
                Your name
              </label>
              <input
                id="creatorName"
                type="text"
                value={creatorName}
                onChange={(e) => setCreatorName(e.target.value)}
                placeholder="Priya"
                className="mt-2 w-full rounded-lg border border-[#e5e1d8] bg-white px-4 py-2.5 text-sm focus:border-[#255a43] focus:outline-none focus:ring-2 focus:ring-[#255a43]/20"
              />
            </div>

            <div>
              <label htmlFor="brandName" className="block text-sm font-medium text-[#252b25]">
                Brand name
              </label>
              <input
                id="brandName"
                type="text"
                value={brandName}
                onChange={(e) => setBrandName(e.target.value)}
                placeholder="GlowCo"
                className="mt-2 w-full rounded-lg border border-[#e5e1d8] bg-white px-4 py-2.5 text-sm focus:border-[#255a43] focus:outline-none focus:ring-2 focus:ring-[#255a43]/20"
              />
            </div>

            <div>
              <label htmlFor="contactName" className="block text-sm font-medium text-[#252b25]">
                Contact name
              </label>
              <input
                id="contactName"
                type="text"
                value={contactName}
                onChange={(e) => setContactName(e.target.value)}
                placeholder="Anjali"
                className="mt-2 w-full rounded-lg border border-[#e5e1d8] bg-white px-4 py-2.5 text-sm focus:border-[#255a43] focus:outline-none focus:ring-2 focus:ring-[#255a43]/20"
              />
            </div>

            <div>
              <label htmlFor="product" className="block text-sm font-medium text-[#252b25]">
                Product
              </label>
              <input
                id="product"
                type="text"
                value={product}
                onChange={(e) => setProduct(e.target.value)}
                placeholder="vitamin C serum"
                className="mt-2 w-full rounded-lg border border-[#e5e1d8] bg-white px-4 py-2.5 text-sm focus:border-[#255a43] focus:outline-none focus:ring-2 focus:ring-[#255a43]/20"
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="likedThing" className="block text-sm font-medium text-[#252b25]">
                One thing you like about it
              </label>
              <input
                id="likedThing"
                type="text"
                value={likedThing}
                onChange={(e) => setLikedThing(e.target.value)}
                placeholder="how fast it absorbs"
                className="mt-2 w-full rounded-lg border border-[#e5e1d8] bg-white px-4 py-2.5 text-sm focus:border-[#255a43] focus:outline-none focus:ring-2 focus:ring-[#255a43]/20"
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="videoIdea" className="block text-sm font-medium text-[#252b25]">
                Video idea
              </label>
              <input
                id="videoIdea"
                type="text"
                value={videoIdea}
                onChange={(e) => setVideoIdea(e.target.value)}
                placeholder="my morning routine with closeups of the texture"
                className="mt-2 w-full rounded-lg border border-[#e5e1d8] bg-white px-4 py-2.5 text-sm focus:border-[#255a43] focus:outline-none focus:ring-2 focus:ring-[#255a43]/20"
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="secondIdea" className="block text-sm font-medium text-[#252b25]">
                Second idea <span className="text-xs font-normal text-[#697078]">(for follow-up)</span>
              </label>
              <input
                id="secondIdea"
                type="text"
                value={secondIdea}
                onChange={(e) => setSecondIdea(e.target.value)}
                placeholder="before and after shots over two weeks"
                className="mt-2 w-full rounded-lg border border-[#e5e1d8] bg-white px-4 py-2.5 text-sm focus:border-[#255a43] focus:outline-none focus:ring-2 focus:ring-[#255a43]/20"
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="portfolioLink" className="block text-sm font-medium text-[#252b25]">
                Portfolio link
              </label>
              <input
                id="portfolioLink"
                type="url"
                value={portfolioLink}
                onChange={(e) => setPortfolioLink(e.target.value)}
                placeholder="https://instagram.com/yourhandle"
                className="mt-2 w-full rounded-lg border border-[#e5e1d8] bg-white px-4 py-2.5 text-sm focus:border-[#255a43] focus:outline-none focus:ring-2 focus:ring-[#255a43]/20"
              />
            </div>
          </div>
        </div>

        {/* Templates */}
        <div className="mt-8 space-y-6">
          {/* First Email */}
          <div className="rounded-[20px] border border-[#e5e1d8] bg-white p-6 sm:p-8">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-lg font-semibold">First Email</h2>
                <p className="mt-1 text-xs text-[#697078]">Use this to introduce yourself</p>
              </div>
              <button
                onClick={() => copyTemplate("email", emailTemplate)}
                className="flex items-center gap-2 rounded-lg border border-[#255a43] bg-[#255a43] px-4 py-2 text-sm font-semibold text-white hover:bg-[#1e4a35] transition-colors"
                aria-label="Copy first email template"
              >
                {copiedTemplate === "email" ? (
                  <>
                    <Check className="h-4 w-4" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" />
                    Copy
                  </>
                )}
              </button>
            </div>
            <pre className="mt-4 whitespace-pre-wrap rounded-lg bg-[#fbf8f3] p-4 text-sm leading-relaxed text-[#252b25] font-sans">
              {emailTemplate}
            </pre>
          </div>

          {/* Follow-up */}
          <div className="rounded-[20px] border border-[#e5e1d8] bg-white p-6 sm:p-8">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-lg font-semibold">Follow-up</h2>
                <p className="mt-1 text-xs text-[#697078]">If they don&apos;t reply in a week</p>
              </div>
              <button
                onClick={() => copyTemplate("followup", followUpTemplate)}
                className="flex items-center gap-2 rounded-lg border border-[#255a43] bg-[#255a43] px-4 py-2 text-sm font-semibold text-white hover:bg-[#1e4a35] transition-colors"
                aria-label="Copy follow-up template"
              >
                {copiedTemplate === "followup" ? (
                  <>
                    <Check className="h-4 w-4" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" />
                    Copy
                  </>
                )}
              </button>
            </div>
            <pre className="mt-4 whitespace-pre-wrap rounded-lg bg-[#fbf8f3] p-4 text-sm leading-relaxed text-[#252b25] font-sans">
              {followUpTemplate}
            </pre>
          </div>

          {/* DM */}
          <div className="rounded-[20px] border border-[#e5e1d8] bg-white p-6 sm:p-8">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-lg font-semibold">DM</h2>
                <p className="mt-1 text-xs text-[#697078]">When you don&apos;t have an email</p>
              </div>
              <button
                onClick={() => copyTemplate("dm", dmTemplate)}
                className="flex items-center gap-2 rounded-lg border border-[#255a43] bg-[#255a43] px-4 py-2 text-sm font-semibold text-white hover:bg-[#1e4a35] transition-colors"
                aria-label="Copy DM template"
              >
                {copiedTemplate === "dm" ? (
                  <>
                    <Check className="h-4 w-4" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" />
                    Copy
                  </>
                )}
              </button>
            </div>
            <pre className="mt-4 whitespace-pre-wrap rounded-lg bg-[#fbf8f3] p-4 text-sm leading-relaxed text-[#252b25] font-sans">
              {dmTemplate}
            </pre>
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
