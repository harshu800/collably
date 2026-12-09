"use client";

import Link from "next/link";
import {
  ArrowRight,
  CircleDollarSign,
  Handshake,
  Sparkles,
  UsersRound,
} from "lucide-react";
import { useCollaborations, useCreators, useMyProfile } from "@/lib/api/queries";
import type { Collaboration } from "@/lib/api/types";
import { formatDisplayText } from "@/lib/format-text";
import { formatINR } from "@/lib/money";
import { publicFileUrl } from "@/lib/api/client";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { ProgressRing } from "@/components/ui/ProgressRing";
import { StatTile } from "@/components/ui/StatTile";
import { EmptyState } from "@/components/states/EmptyState";
import { ErrorState } from "@/components/states/ErrorState";
import { LoadingState } from "@/components/states/LoadingState";
import { CreatorCard } from "@/components/ui/CreatorCard";

function initials(name?: string | null) {
  return name?.trim().split(/\s+/).slice(0, 2).map((part) => part[0]?.toUpperCase()).join("") || "B";
}

function statusTone(status: string) {
  if (["completed", "paid"].includes(status.toLowerCase())) return "success" as const;
  if (["cancelled", "disputed", "failed"].includes(status.toLowerCase())) return "danger" as const;
  if (["review", "submitted"].includes(status.toLowerCase())) return "warning" as const;
  return "info" as const;
}

function CollaborationPreview({ item }: { item: Collaboration }) {
  return (
    <Link
      href={`/brand/collaborations/${item.id}`}
      className="flex min-h-[72px] items-center justify-between gap-4 rounded-2xl border border-line bg-white px-4 py-3 transition hover:border-rose hover:shadow-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-deep"
    >
      <div className="flex min-w-0 items-center gap-3">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-sage-wash text-sage">
          <Handshake size={18} aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-ink">Creator collaboration</p>
          <p className="mt-1 text-xs text-muted">{formatINR(item.price_paise)}</p>
        </div>
      </div>
      <Badge tone={statusTone(item.status)}>{formatDisplayText(item.status.replace(/[_-]+/g, " "))}</Badge>
    </Link>
  );
}

export default function BrandOverviewPage() {
  const profileQuery = useMyProfile();
  const collaborationsQuery = useCollaborations();
  const creatorsQuery = useCreators({ page: 1, page_size: 3 });
  const profile = profileQuery.data?.brand;
  const collaborations = collaborationsQuery.data ?? [];
  const active = collaborations.filter(
    (item) => !["completed", "cancelled"].includes(item.status.toLowerCase()),
  );
  const completed = collaborations.filter(
    (item) => item.status.toLowerCase() === "completed",
  );
  const activeSpend = active.reduce((sum, item) => sum + item.price_paise, 0);
  const checklist = [
    { label: "Add your brand logo", complete: Boolean(profile?.logo_file_id) },
    { label: "Tell your brand story", complete: Boolean(profile?.description?.trim()) },
    { label: "Choose your category", complete: Boolean(profile?.industry?.trim()) },
    { label: "Add your website", complete: Boolean(profile?.website?.trim()) },
  ];
  const completion = Math.round(
    (checklist.filter((item) => item.complete).length / checklist.length) * 100,
  );
  const companyName = formatDisplayText(profile?.company_name) || "Your brand";

  if (profileQuery.isLoading || collaborationsQuery.isLoading || creatorsQuery.isLoading) {
    return <LoadingState label="Getting your brand space ready…" />;
  }
  if (profileQuery.isError || collaborationsQuery.isError || creatorsQuery.isError) {
    return (
      <ErrorState
        description="We couldn’t load your dashboard just now."
        onRetry={() => {
          void profileQuery.refetch();
          void collaborationsQuery.refetch();
          void creatorsQuery.refetch();
        }}
      />
    );
  }

  return (
    <div className="space-y-8">
      <header className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold text-rose-deep">Your brand space</p>
          <div className="mt-1 flex items-center gap-3">
            <Avatar
              initials={initials(companyName)}
              imageUrl={profile?.logo_file_id ? publicFileUrl(profile.logo_file_id) : null}
              alt={`${companyName} logo`}
              className="h-12 w-12 rounded-2xl text-sm"
            />
            <h1 className="font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
              Welcome, {companyName}
            </h1>
          </div>
          <p className="mt-2 text-sm leading-6 text-muted">
            Find creators who can bring your products and point of view to life.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/brand/creators"
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-rose-deep px-4 text-sm font-semibold text-white transition hover:bg-[#963D4B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-deep focus-visible:ring-offset-2"
          >
            <UsersRound size={16} aria-hidden="true" /> Discover creators
          </Link>
          <Link
            href="/brand/profile"
            className="inline-flex min-h-11 items-center justify-center rounded-xl border border-line bg-white px-4 text-sm font-semibold text-ink transition hover:border-rose hover:bg-rose-wash"
          >
            Complete brand profile
          </Link>
        </div>
      </header>

      <Card className="overflow-hidden border-rose-pale bg-[linear-gradient(115deg,#FFF8F5_0%,#FFFFFF_58%,#F7F1EB_100%)]">
        <CardContent className="flex flex-col gap-5 p-5 sm:flex-row sm:items-center sm:gap-7 sm:p-7">
          <ProgressRing value={completion} size={82} strokeWidth={8} />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-display text-xl font-semibold text-ink">Build trust with a thoughtful profile</h2>
              <Badge tone={completion === 100 ? "success" : "info"}>{completion}% complete</Badge>
            </div>
            <p className="mt-1 text-sm text-muted">
              Give creators the context they need before reaching out.
            </p>
            <ul className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
              {checklist.map((item) => (
                <li key={item.label}>
                  <Link href="/brand/profile" className="flex min-h-11 items-center gap-2 rounded-xl bg-white/80 px-3 text-sm text-ink-soft transition hover:bg-white hover:text-rose-deep">
                    <span className={`grid h-5 w-5 shrink-0 place-items-center rounded-full text-xs font-bold ${item.complete ? "bg-sage-wash text-sage" : "bg-cream-deep text-muted"}`} aria-hidden="true">
                      {item.complete ? "✓" : "·"}
                    </span>
                    <span className={item.complete ? "text-muted line-through" : ""}>{item.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <Link href="/brand/profile" className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl px-3 text-sm font-semibold text-rose-deep transition hover:bg-rose-wash">
            Edit profile <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </CardContent>
      </Card>

      <section aria-label="Brand stats" className="-mx-4 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0">
        <div className="flex min-w-max gap-3 sm:grid sm:min-w-0 sm:grid-cols-2 lg:grid-cols-4">
          <StatTile label="Active collabs" value={active.length} icon={Handshake} detail="Projects underway" />
          <StatTile label="Completed" value={completed.length} icon={Sparkles} detail="Finished projects" />
          <StatTile label="Active spend" value={formatINR(activeSpend)} icon={CircleDollarSign} detail="Agreed project value" />
          <StatTile label="Creators to explore" value={creatorsQuery.data?.total ?? 0} icon={UsersRound} detail="Creator profiles available" />
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex items-end justify-between gap-3">
          <div>
            <p className="text-sm font-semibold text-rose-deep">Work in motion</p>
            <h2 className="mt-1 font-display text-2xl font-semibold text-ink">Recent collaborations</h2>
          </div>
          <Link href="/brand/collaborations" className="inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-rose-deep hover:text-[#963D4B]">
            See all <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </div>
        {active.length ? (
          <ul className="grid gap-3 md:grid-cols-2">
            {active.slice(0, 4).map((item) => (
              <li key={item.id}><CollaborationPreview item={item} /></li>
            ))}
          </ul>
        ) : (
          <EmptyState
            title="Your creator partnerships will show up here"
            description="Discover creators whose style fits your brand, then start a collaboration to keep the brief, content and payments organized."
            action={
              <Link href="/brand/creators" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-rose-deep px-4 text-sm font-semibold text-white transition hover:bg-[#963D4B]">
                Find your first creator <ArrowRight size={15} aria-hidden="true" />
              </Link>
            }
          />
        )}
      </section>

      <section className="space-y-4">
        <div className="flex items-end justify-between gap-3">
          <div>
            <p className="text-sm font-semibold text-rose-deep">A little inspiration</p>
            <h2 className="mt-1 font-display text-2xl font-semibold text-ink">Creators to explore</h2>
          </div>
          <Link href="/brand/creators" className="inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-rose-deep hover:text-[#963D4B]">
            Browse all <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </div>
        {creatorsQuery.data?.items.length ? (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {creatorsQuery.data.items.map((creator) => (
              <CreatorCard key={creator.id} creator={creator} />
            ))}
          </div>
        ) : (
          <EmptyState
            title="Creator profiles are on their way"
            description="When creators join the marketplace, you’ll be able to browse their work, niches and starting rates here."
            action={<Link href="/brand/profile" className="inline-flex min-h-11 items-center justify-center rounded-xl border border-line bg-white px-4 text-sm font-semibold text-ink hover:bg-cream">Polish your brand profile</Link>}
          />
        )}
      </section>
    </div>
  );
}
