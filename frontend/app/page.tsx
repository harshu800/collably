"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  Check,
  CircleDollarSign,
  Clock3,
  FileCheck2,
  Handshake,
  MapPin,
  Megaphone,
  PackageCheck,
  Search,
  ShieldCheck,
  Sparkles,
  UsersRound,
  WalletCards,
} from "lucide-react";
import { EmptyState } from "@/components/states/EmptyState";
import { ErrorState } from "@/components/states/ErrorState";
import { LoadingState } from "@/components/states/LoadingState";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { useCampaigns, useCreators, usePublicBrand } from "@/lib/api/queries";
import type { Campaign, CreatorPublic } from "@/lib/api/types";
import { publicFileUrl } from "@/lib/api/client";
import { formatINR } from "@/lib/money";
import { FoundingSpotsNote } from "@/components/ui/FoundingSpotsNote";

const steps = [
  {
    number: "01",
    icon: Search,
    title: "Discover",
    description: "Find creators or brand opportunities that match your goals.",
    color: "bg-[#E9EBDD] text-[#344B35]",
  },
  {
    number: "02",
    icon: Handshake,
    title: "Connect",
    description: "Start conversations and agree on collaboration details.",
    color: "bg-[#FFE1D6] text-[#9A4D32]",
  },
  {
    number: "03",
    icon: PackageCheck,
    title: "Collaborate",
    description: "Work with clear expectations, deliverables and timelines.",
    color: "bg-[#D9F5E8] text-[#176B4B]",
  },
];

const trustPoints = [
  {
    icon: FileCheck2,
    title: "Clear agreements",
    description:
      "Both sides can agree on campaign expectations before work begins.",
    color: "bg-[#E9EBDD] text-[#344B35]",
  },
  {
    icon: Check,
    title: "Defined deliverables",
    description:
      "Know what's expected, including content, revision limits and timelines.",
    color: "bg-[#FFE1D6] text-[#9A4D32]",
  },
  {
    icon: WalletCards,
    title: "Funding visibility",
    description:
      "See campaign funding status before starting work.",
    color: "bg-[#D9F5E8] text-[#176B4B]",
  },
];

function initials(name: string | null | undefined): string {
  return (
    name
      ?.trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join("") || "C"
  );
}

function formatDeadline(value: string | null): string | null {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

function formatFollowers(count: number): string {
  return new Intl.NumberFormat("en-IN", {
    notation: count >= 10_000 ? "compact" : "standard",
    maximumFractionDigits: 1,
  }).format(count);
}

function CampaignBrand({ brandId }: { brandId: string }) {
  const brandQuery = usePublicBrand(brandId);
  const brand = brandQuery.data;

  return (
    <div className="flex min-w-0 items-center gap-3">
      {brand?.logo_file_id ? (
        <Image
          src={publicFileUrl(brand.logo_file_id)}
          alt={`${brand.company_name ?? "Brand"} logo`}
          width={44}
          height={44}
          unoptimized
          className="h-11 w-11 rounded-xl border border-slate-100 bg-white object-cover"
        />
      ) : (
        <span
          aria-hidden="true"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#E9EBDD] text-sm font-bold text-[#344B35]"
        >
          {initials(brand?.company_name)}
        </span>
      )}
      <span className="min-w-0">
        <span className="block truncate text-sm font-semibold text-slate-800">
          {brand?.company_name || "Brand"}
        </span>
        <span className="mt-0.5 block truncate text-xs text-slate-500">
          {brand?.industry || "Campaign partner"}
        </span>
      </span>
    </div>
  );
}

function CampaignCard({ campaign }: { campaign: Campaign }) {
  const deadline = formatDeadline(campaign.submission_deadline);
  const deliverables = campaign.deliverable_spec
    .map((item) => item.description)
    .filter((description): description is string => typeof description === "string")
    .slice(0, 2);
  const campaignType =
    campaign.type === "hybrid"
      ? "UGC + influencer"
      : campaign.type === "ugc"
        ? "UGC"
        : "Influencer";

  return (
    <Card className="group flex h-full flex-col overflow-hidden rounded-3xl border-[#E4E7DE] bg-white shadow-[0_8px_24px_rgba(52,75,53,0.06)] transition duration-200 hover:-translate-y-1 hover:border-[#CDB6F4] hover:shadow-[0_16px_34px_rgba(52,75,53,0.12)]">
      <div className="flex items-start justify-between gap-3 px-5 pt-5 sm:px-6 sm:pt-6">
        <CampaignBrand brandId={campaign.brand_id} />
        <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#D9F5E8] px-2.5 py-1 text-[11px] font-semibold capitalize text-[#176B4B]">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
          Open
        </span>
      </div>

      <div className="flex flex-1 flex-col px-5 pb-5 pt-5 sm:px-6 sm:pb-6">
        <h3 className="text-lg font-bold leading-snug text-[#252B25]">
          {campaign.title}
        </h3>
        <div className="mt-3 flex flex-wrap gap-2">
          <Badge className="bg-[#E9EBDD] text-[#293D2A]">{campaignType}</Badge>
          {campaign.niches.slice(0, 2).map((niche) => (
            <Badge key={niche} className="bg-[#F7F7F0] text-slate-700">
              {niche}
            </Badge>
          ))}
          {campaign.platforms.slice(0, 1).map((platform) => (
            <Badge key={platform} className="bg-slate-100 text-slate-700">
              {platform}
            </Badge>
          ))}
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3 rounded-2xl bg-[#F7F7F0] p-4">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-wide text-slate-500">
              Budget
            </p>
            <p className="mt-1 inline-flex items-center gap-1 text-sm font-bold text-[#293D2A]">
              <CircleDollarSign aria-hidden="true" size={15} />
              {formatINR(campaign.budget_paise)}
            </p>
          </div>
          {deadline ? (
            <div>
              <p className="text-[11px] font-medium uppercase tracking-wide text-slate-500">
                Apply by
              </p>
              <p className="mt-1 inline-flex items-center gap-1 text-sm font-semibold text-slate-700">
                <CalendarDays aria-hidden="true" size={14} />
                {deadline}
              </p>
            </div>
          ) : null}
          <div className={deadline ? "col-span-2 border-t border-slate-200 pt-3" : "col-span-2"}>
            <p className="text-[11px] font-medium uppercase tracking-wide text-slate-500">
              Looking for
            </p>
            <p className="mt-1 text-sm font-semibold text-slate-700">
              {campaign.number_of_creators} creator
              {campaign.number_of_creators === 1 ? "" : "s"}
            </p>
          </div>
        </div>

        {deliverables.length > 0 ? (
          <div className="mt-4">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              Deliverables
            </p>
            <ul className="mt-2 space-y-1.5">
              {deliverables.map((item) => (
                <li key={item} className="flex gap-2 text-sm text-slate-600">
                  <Check
                    aria-hidden="true"
                    className="mt-0.5 shrink-0 text-emerald-600"
                    size={15}
                  />
                  <span className="line-clamp-1">{item}</span>
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        <Link
          href={`/campaigns/${campaign.id}`}
          className="mt-5 inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-[#344B35] px-4 text-sm font-semibold text-white transition hover:bg-[#293D2A] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#344B35]"
        >
          View campaign <ArrowUpRight aria-hidden="true" size={16} />
        </Link>
      </div>
    </Card>
  );
}

function CreatorCard({ creator }: { creator: CreatorPublic }) {
  const instagram = creator.social_handles.find(
    (social) => social.platform.toLowerCase() === "instagram",
  );
  const followers = instagram?.follower_count;
  const location = [creator.city, creator.state].filter(Boolean).join(", ");

  return (
    <Link
      href={`/creators/${creator.id}`}
      className="group rounded-3xl border border-[#E4E7DE] bg-white p-5 shadow-[0_8px_24px_rgba(52,75,53,0.05)] transition duration-200 hover:-translate-y-1 hover:shadow-[0_16px_30px_rgba(52,75,53,0.1)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#344B35]"
    >
      <div className="flex items-center gap-3.5">
        {creator.avatar_file_id ? (
          <Image
            src={publicFileUrl(creator.avatar_file_id)}
            alt={`${creator.display_name ?? "Creator"} profile picture`}
            width={56}
            height={56}
            unoptimized
            className="h-14 w-14 shrink-0 rounded-2xl border border-slate-100 object-cover"
          />
        ) : (
          <span
            aria-hidden="true"
            className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#E9EBDD] text-base font-bold text-[#344B35]"
          >
            {initials(creator.display_name)}
          </span>
        )}
        <span className="min-w-0 flex-1">
          <span className="block truncate font-bold text-[#252B25]">
            {creator.display_name ?? "Creator"}
          </span>
          {instagram ? (
            <span className="mt-1 block truncate text-sm text-slate-500">
              {instagram.handle}
            </span>
          ) : null}
        </span>
        <ArrowUpRight
          aria-hidden="true"
          className="shrink-0 text-slate-400 transition group-hover:text-[#344B35]"
          size={18}
        />
      </div>
      <div className="mt-4 flex min-h-7 flex-wrap gap-1.5">
        {creator.niches.slice(0, 3).map((niche) => (
          <Badge key={niche} className="bg-[#F7F7F0] text-[#293D2A]">
            {niche}
          </Badge>
        ))}
      </div>
      {(location || followers != null) && (
        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-slate-100 pt-4 text-xs text-slate-500">
          {location ? (
            <span className="inline-flex items-center gap-1">
              <MapPin aria-hidden="true" size={14} />
              {location}
            </span>
          ) : null}
          {followers != null ? (
            <span className="inline-flex items-center gap-1">
              <UsersRound aria-hidden="true" size={14} />
              {formatFollowers(followers)} followers Â· self-reported
            </span>
          ) : null}
        </div>
      )}
    </Link>
  );
}

function CampaignPreview({
  campaign,
  creator,
}: {
  campaign?: Campaign;
  creator?: CreatorPublic;
}) {
  return (
    <div className="relative mx-auto w-full max-w-[34rem]">
      <div className="absolute -left-5 top-8 h-24 w-24 rounded-full bg-[#FFE1D6]" />
      <div className="absolute -bottom-4 right-0 h-28 w-28 rounded-full bg-[#D9F5E8]" />
      <div className="relative rounded-[2rem] border border-[#E4E7DE] bg-[#E9EBDD] p-4 shadow-[0_24px_70px_rgba(52,75,53,0.12)] sm:p-6">
        <div className="rounded-[1.5rem] border border-white bg-white p-5 sm:p-6">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div>
              <p className="text-sm font-bold text-[#252B25]">A good match starts here</p>
              <p className="mt-1 text-xs text-slate-500">Campaigns & creator discovery</p>
            </div>
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#F7F7F0] text-[#344B35]">
              <Sparkles aria-hidden="true" size={20} />
            </span>
          </div>

          {campaign ? (
            <div className="mt-4 rounded-2xl border border-[#E4E7DE] bg-[#F7F7F0] p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#344B35]">
                  Featured opportunity
                </span>
                <span className="rounded-full bg-[#D9F5E8] px-2.5 py-1 text-[10px] font-semibold text-[#176B4B]">
                  Open
                </span>
              </div>
              <p className="mt-3 line-clamp-2 text-lg font-bold text-[#252B25]">
                {campaign.title}
              </p>
              <p className="mt-1 text-sm text-slate-500">
                {campaign.niches.slice(0, 2).join(" Â· ") || campaign.type}
              </p>
              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                <span className="text-sm font-bold text-[#293D2A]">
                  {formatINR(campaign.budget_paise)}
                </span>
                <Link
                  href={`/campaigns/${campaign.id}`}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#344B35] hover:text-[#293D2A]"
                >
                  Explore <ArrowRight aria-hidden="true" size={14} />
                </Link>
              </div>
            </div>
          ) : (
            <div className="mt-4 rounded-2xl bg-[#F7F7F0] p-5">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E9EBDD] text-[#344B35]">
                <Megaphone aria-hidden="true" size={19} />
              </span>
              <p className="mt-3 text-sm font-semibold text-[#252B25]">
                Discover brand opportunities
              </p>
              <p className="mt-1 text-xs leading-5 text-slate-500">
                Browse open campaigns and find one that suits your creative work.
              </p>
            </div>
          )}

          {creator ? (
            <Link
              href={`/creators/${creator.id}`}
              className="mt-3 flex items-center gap-3 rounded-2xl bg-[#F2FBF6] p-3.5 transition hover:bg-[#E8F8EF]"
            >
              {creator.avatar_file_id ? (
                <Image
                  src={publicFileUrl(creator.avatar_file_id)}
                  alt=""
                  width={40}
                  height={40}
                  unoptimized
                  className="h-10 w-10 rounded-xl object-cover"
                />
              ) : (
                <span
                  aria-hidden="true"
                  className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-xs font-bold text-[#176B4B]"
                >
                  {initials(creator.display_name)}
                </span>
              )}
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-semibold text-slate-800">
                  {creator.display_name ?? "Creator"}
                </span>
                <span className="mt-0.5 block truncate text-xs text-slate-500">
                  {creator.niches.slice(0, 2).join(" Â· ") || "Creator profile"}
                </span>
              </span>
              <ArrowUpRight aria-hidden="true" className="text-[#20865C]" size={17} />
            </Link>
          ) : (
            <div className="mt-3 flex items-center gap-3 rounded-2xl bg-[#F2FBF6] p-3.5">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-[#20865C]">
                <UsersRound aria-hidden="true" size={19} />
              </span>
              <span className="text-sm font-semibold text-slate-700">
                Meet creators with fresh ideas
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function LandingPage() {
  const campaignsQuery = useCampaigns({ page: 1, page_size: 4 });
  const creatorsQuery = useCreators({ page: 1, page_size: 3 });
  const campaigns = (campaignsQuery.data?.items ?? [])
    .filter((campaign) => campaign.status === "open")
    .slice(0, 3);
  const creators = creatorsQuery.data?.items ?? [];

  return (
    <main className="min-h-screen overflow-hidden bg-[#F7F7F0] text-[#252B25]">
      <header className="relative z-10 border-b border-[#E7DDF8] bg-[#F7F7F0]">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-4 sm:px-8">
          <Link href="/" className="flex shrink-0 items-center gap-2.5" aria-label="Collably home">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#344B35] text-sm font-bold text-white shadow-sm">
              C
            </span>
            <span className="text-xl font-bold tracking-tight text-[#252B25]">
              collably<span className="text-[#344B35]">.</span>
            </span>
          </Link>

          <nav aria-label="Main navigation" className="hidden items-center gap-6 lg:flex">
            <Link className="text-sm font-medium text-slate-700 transition hover:text-[#344B35]" href="#for-creators">
              For Creators
            </Link>
            <Link className="text-sm font-medium text-slate-700 transition hover:text-[#344B35]" href="#for-brands">
              For Brands
            </Link>
            <Link className="text-sm font-medium text-slate-700 transition hover:text-[#344B35]" href="/campaigns">
              Explore Campaigns
            </Link>
            <Link className="text-sm font-medium text-slate-700 transition hover:text-[#344B35]" href="/how-it-works">
              How It Works
            </Link>
          </nav>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-3">
            <Link
              href="/sign-in"
              className="rounded-full px-3 py-2 text-sm font-semibold text-slate-700 transition hover:bg-white hover:text-[#293D2A] sm:px-4"
            >
              Login
            </Link>
            <Link
              href="/sign-up"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#344B35] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-[#293D2A] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#344B35] sm:px-5"
            >
              Sign Up <ArrowRight aria-hidden="true" size={15} />
            </Link>
          </div>
        </div>
        <nav
          aria-label="Mobile navigation"
          className="flex gap-5 overflow-x-auto border-t border-[#E7DDF8] px-5 py-3 lg:hidden sm:px-8"
        >
          <Link className="shrink-0 text-xs font-semibold text-slate-700" href="#for-creators">
            For Creators
          </Link>
          <Link className="shrink-0 text-xs font-semibold text-slate-700" href="#for-brands">
            For Brands
          </Link>
          <Link className="shrink-0 text-xs font-semibold text-slate-700" href="/campaigns">
            Explore Campaigns
          </Link>
          <Link className="shrink-0 text-xs font-semibold text-slate-700" href="/how-it-works">
            How It Works
          </Link>
        </nav>
      </header>

      <section className="relative mx-auto grid max-w-7xl items-center gap-12 px-5 pb-14 pt-12 sm:px-8 sm:pb-16 sm:pt-16 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14 lg:pb-20 lg:pt-20">
        <div className="relative z-10">
          <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#E4E7DE] bg-white/80 px-3.5 py-2 text-[11px] font-bold uppercase tracking-[0.14em] text-[#293D2A] sm:text-xs">
            <span className="h-2 w-2 rounded-full bg-[#344B35]" />
            Creator Ã— Brand Marketplace
          </p>
          <h1 className="max-w-2xl text-[2.6rem] font-bold leading-[1.08] tracking-[-0.045em] text-[#252B25] sm:text-5xl lg:text-[3.8rem]">
            Where creators and brands find their next{" "}
            <span className="text-[#344B35]">collaboration.</span>
          </h1>
          <p className="mt-5 max-w-xl text-base leading-7 text-slate-700 sm:text-lg sm:leading-8">
            Discover brand opportunities, connect with talented creators, and
            turn great ideas into meaningful collaborations.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link
              href="/campaigns"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-md bg-[#344B35] px-6 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:bg-[#293D2A] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#344B35]"
            >
              Find your next collab <ArrowRight aria-hidden="true" size={17} />
            </Link>
            <Link
              href="/creators"
              className="inline-flex min-h-12 items-center justify-center rounded-full border border-[#E4E7DE] bg-white/80 px-6 text-sm font-semibold text-[#293D2A] transition hover:border-[#344B35] hover:bg-white"
            >
              Explore creators
            </Link>
          </div>
          <div className="mt-4">
            <FoundingSpotsNote />
          </div>
          <p className="mt-6 max-w-xl text-sm leading-6 text-slate-600">
            Clear collaboration terms <span className="px-1 text-[#9A7AC7]">Â·</span>
            Defined deliverables <span className="px-1 text-[#9A7AC7]">Â·</span>
            Transparent funding status
          </p>
          <Link
            href="#featured-campaigns"
            className="mt-7 inline-flex items-center gap-2 text-xs font-semibold text-[#344B35] transition hover:text-[#293D2A]"
          >
            Browse current opportunities <ArrowDown aria-hidden="true" size={14} />
          </Link>
        </div>

        <CampaignPreview campaign={campaigns[0]} creator={creators[0]} />
      </section>

      <section
        id="featured-campaigns"
        className="scroll-mt-6 border-y border-[#E4E7DE] bg-[#E9EBDD] py-14 sm:py-16"
      >
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#344B35]">
                Featured collaboration campaigns
              </p>
              <h2 className="mt-2 text-3xl font-bold tracking-tight text-[#252B25] sm:text-4xl">
                Find your next brand collaboration.
              </h2>
              <p className="mt-3 leading-7 text-slate-700">
                Discover exciting opportunities from growing brands and find
                campaigns that match your niche.
              </p>
            </div>
            <Link
              href="/campaigns"
              className="inline-flex shrink-0 items-center gap-2 text-sm font-bold text-[#344B35] transition hover:text-[#293D2A]"
            >
              View All Campaigns <ArrowRight aria-hidden="true" size={16} />
            </Link>
          </div>

          {campaignsQuery.isLoading ? (
            <div className="mt-8 rounded-3xl border border-[#E4E7DE] bg-white/70 px-4 py-8">
              <LoadingState label="Loading open campaigns" />
            </div>
          ) : campaignsQuery.isError ? (
            <div className="mt-8 rounded-3xl border border-[#E4E7DE] bg-white p-6">
              <ErrorState
                description="Could not load open campaigns."
                onRetry={() => void campaignsQuery.refetch()}
              />
            </div>
          ) : campaigns.length === 0 ? (
            <div className="mt-8 rounded-3xl border border-[#E4E7DE] bg-white px-5 py-8 text-center shadow-sm sm:px-8">
              <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F7F7F0] text-[#344B35]">
                <Clock3 aria-hidden="true" size={22} />
              </span>
              <h3 className="mt-4 text-lg font-bold text-[#252B25]">
                No open campaigns right now
              </h3>
              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-600">
                New opportunities are added by brands regularly. Check back
                soon or browse all campaigns.
              </p>
              <Link
                href="/campaigns"
                className="mt-5 inline-flex min-h-10 items-center justify-center rounded-full bg-[#344B35] px-5 text-sm font-semibold text-white transition hover:bg-[#293D2A]"
              >
                Explore campaigns
              </Link>
            </div>
          ) : (
            <ul className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {campaigns.map((campaign) => (
                <li key={campaign.id}>
                  <CampaignCard campaign={campaign} />
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      <section className="bg-[#F7F7F0] py-14 sm:py-16">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#344B35]">
                Creator discovery
              </p>
              <h2 className="mt-2 text-3xl font-bold tracking-tight text-[#252B25] sm:text-4xl">
                Meet creators worth collaborating with.
              </h2>
              <p className="mt-3 leading-7 text-slate-700">
                Discover talented creators and find the right people to bring
                your brand ideas to life.
              </p>
            </div>
            <Link
              href="/creators"
              className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-full border border-[#E4E7DE] bg-white px-5 text-sm font-semibold text-[#293D2A] transition hover:border-[#344B35]"
            >
              Explore Creators <ArrowRight aria-hidden="true" size={16} />
            </Link>
          </div>

          {creatorsQuery.isLoading ? (
            <div className="mt-8 rounded-3xl border border-[#E4E7DE] bg-white/70 px-4 py-8">
              <LoadingState label="Loading creators" />
            </div>
          ) : creatorsQuery.isError ? (
            <div className="mt-8 rounded-3xl border border-[#E4E7DE] bg-white p-6">
              <ErrorState
                description="Could not load creator profiles."
                onRetry={() => void creatorsQuery.refetch()}
              />
            </div>
          ) : creators.length === 0 ? (
            <div className="mt-8 rounded-3xl border border-[#E4E7DE] bg-white">
              <EmptyState
                title="Creator profiles are on the way"
                description="As creators complete onboarding, their public profiles will appear here."
              />
            </div>
          ) : (
            <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {creators.slice(0, 3).map((creator) => (
                <li key={creator.id}>
                  <CreatorCard creator={creator} />
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      <section className="border-y border-[#E4E7DE] bg-[#E9EBDD] py-14 sm:py-16">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#344B35]">
              Find your place here
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-[#252B25] sm:text-4xl">
              Made for creators and growing brands.
            </h2>
          </div>
          <div className="mt-8 grid gap-5 md:grid-cols-2">
            <article
              id="for-creators"
              className="scroll-mt-6 rounded-3xl border border-[#E4E7DE] bg-white p-6 shadow-[0_8px_24px_rgba(52,75,53,0.06)] sm:p-8"
            >
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E9EBDD] text-[#344B35]">
                <Sparkles aria-hidden="true" size={22} />
              </span>
              <p className="mt-5 text-xs font-bold uppercase tracking-[0.14em] text-[#344B35]">
                For Creators
              </p>
              <h3 className="mt-2 text-2xl font-bold text-[#252B25]">
                Your creativity deserves opportunities.
              </h3>
              <p className="mt-3 max-w-lg leading-7 text-slate-600">
                Discover brands, explore campaigns and find collaborations that
                match your niche.
              </p>
              <Link
                href="/campaigns"
                className="mt-6 inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-[#344B35] px-5 text-sm font-semibold text-white transition hover:bg-[#293D2A]"
              >
                Explore opportunities <ArrowRight aria-hidden="true" size={16} />
              </Link>
            </article>
            <article
              id="for-brands"
              className="scroll-mt-6 rounded-3xl border border-[#E4E7DE] bg-white p-6 shadow-[0_8px_24px_rgba(52,75,53,0.06)] sm:p-8"
            >
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FFE1D6] text-[#9A4D32]">
                <Megaphone aria-hidden="true" size={22} />
              </span>
              <p className="mt-5 text-xs font-bold uppercase tracking-[0.14em] text-[#9A4D32]">
                For Brands
              </p>
              <h3 className="mt-2 text-2xl font-bold text-[#252B25]">
                Find creators who fit your brand.
              </h3>
              <p className="mt-3 max-w-lg leading-7 text-slate-600">
                Discover fresh talent and build meaningful partnerships for
                your next campaign.
              </p>
              <Link
                href="/creators"
                className="mt-6 inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-[#E4E7DE] bg-white px-5 text-sm font-semibold text-[#293D2A] transition hover:border-[#344B35] hover:bg-[#F7F7F0]"
              >
                Discover creators <ArrowRight aria-hidden="true" size={16} />
              </Link>
            </article>
          </div>
        </div>
      </section>

      <section id="how-it-works" className="scroll-mt-6 bg-[#F7F7F0] py-14 sm:py-16">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#344B35]">
              Simple by design
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-[#252B25] sm:text-4xl">
              From first hello to final deliverable.
            </h2>
            <p className="mt-3 leading-7 text-slate-700">
              Collably makes the collaboration process clearer and easier to manage.
            </p>
          </div>
          <ol className="mt-9 grid gap-4 md:grid-cols-3">
            {steps.map(({ number, icon: Icon, title, description, color }) => (
              <li
                key={number}
                className="rounded-3xl border border-[#E4E7DE] bg-white p-6 shadow-[0_8px_24px_rgba(52,75,53,0.05)] sm:p-7"
              >
                <div className="flex items-center justify-between">
                  <span className={`flex h-12 w-12 items-center justify-center rounded-2xl ${color}`}>
                    <Icon aria-hidden="true" size={22} />
                  </span>
                  <span className="text-sm font-bold tracking-[0.12em] text-[#B6A1D8]">
                    {number}
                  </span>
                </div>
                <h3 className="mt-5 text-lg font-bold text-[#252B25]">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-600">{description}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="border-y border-[#E4E7DE] bg-[#E9EBDD] py-14 sm:py-16">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#344B35]">
              Trust and transparency
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-[#252B25] sm:text-4xl">
              Good collaborations start with clarity.
            </h2>
            <p className="mt-3 leading-7 text-slate-700">
              Everything important about your collaboration, in one place.
            </p>
          </div>
          <div className="mt-9 grid gap-4 md:grid-cols-3">
            {trustPoints.map(({ icon: Icon, title, description, color }) => (
              <article
                key={title}
                className="rounded-3xl border border-[#E4E7DE] bg-white p-6 shadow-[0_8px_24px_rgba(52,75,53,0.05)] sm:p-7"
              >
                <span className={`flex h-12 w-12 items-center justify-center rounded-2xl ${color}`}>
                  <Icon aria-hidden="true" size={22} />
                </span>
                <h3 className="mt-5 text-lg font-bold text-[#252B25]">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-600">{description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-[#F7F7F0] px-5 py-14 sm:px-8 sm:py-16">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 rounded-[2rem] border border-[#E4E7DE] bg-[#E9EBDD] p-6 sm:p-9 md:flex-row md:items-center">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#344B35]">
              Your next step
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-[#252B25] sm:text-4xl">
              Your next collaboration starts here.
            </h2>
            <p className="mt-3 leading-7 text-slate-700">
              Whether you&apos;re a creator looking for opportunities or a brand
              looking for fresh talent, there&apos;s a place for you on Collably.
            </p>
          </div>
          <Link
            href="/sign-up"
            className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-full bg-[#344B35] px-6 text-sm font-semibold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-[#293D2A]"
          >
            Join Collably <ArrowRight aria-hidden="true" size={17} />
          </Link>
        </div>
      </section>

      <footer className="border-t border-[#E4E7DE] bg-[#F7F7F0]">
        <div className="mx-auto flex max-w-7xl flex-col gap-5 px-5 py-7 text-sm text-slate-600 sm:px-8 md:flex-row md:items-center md:justify-between">
          <Link href="/" className="font-bold tracking-tight text-[#252B25]">
            collably<span className="text-[#344B35]">.</span>
          </Link>
          <div className="flex flex-wrap gap-x-5 gap-y-2">
            <Link className="transition hover:text-[#344B35]" href="/how-it-works">How it works</Link>
            <Link className="transition hover:text-[#344B35]" href="/faq">FAQ</Link>
            <Link className="transition hover:text-[#344B35]" href="/privacy">Privacy</Link>
            <Link className="transition hover:text-[#344B35]" href="/terms">Terms</Link>
            <Link className="transition hover:text-[#344B35]" href="/creators">Browse creators</Link>
            <Link className="transition hover:text-[#344B35]" href="/campaigns">View brand deals</Link>
          </div>
          <p className="max-w-xl text-xs leading-5 md:text-right">
            Early-stage product. Payments are handled by a mock provider in
            development; real money flow requires licensed payment
            infrastructure and legal review.
          </p>
        </div>
      </footer>
    </main>
  );
}
