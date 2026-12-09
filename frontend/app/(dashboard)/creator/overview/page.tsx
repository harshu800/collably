"use client";

import Link from "next/link";
import { useUser } from "@clerk/nextjs";
import {
  ArrowRight,
  CircleDollarSign,
  Clock3,
  Handshake,
  Sparkles,
  UserRound,
} from "lucide-react";
import { useMyProfile, useCollaborations } from "@/lib/api/queries";
import type { Collaboration } from "@/lib/api/types";
import { formatDisplayText } from "@/lib/format-text";
import { formatINR } from "@/lib/money";
import { Card, CardContent } from "@/components/ui/card";
import { ProgressRing } from "@/components/ui/ProgressRing";
import { StatTile } from "@/components/ui/StatTile";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/states/EmptyState";
import { ErrorState } from "@/components/states/ErrorState";
import { LoadingState } from "@/components/states/LoadingState";

function statusTone(status: string) {
  if (["completed", "paid"].includes(status.toLowerCase())) return "success" as const;
  if (["cancelled", "disputed", "failed"].includes(status.toLowerCase())) return "danger" as const;
  if (["review", "submitted", "awaiting_content"].includes(status.toLowerCase())) return "warning" as const;
  return "info" as const;
}

function displayStatus(status: string) {
  return formatDisplayText(status.replace(/[_-]+/g, " "));
}

function CollaborationRow({ item }: { item: Collaboration }) {
  return (
    <Link
      href={`/creator/collaborations/${item.id}`}
      className="flex min-h-[72px] items-center justify-between gap-4 rounded-2xl border border-line bg-white px-4 py-3 transition hover:border-rose hover:shadow-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-deep"
    >
      <div className="flex min-w-0 items-center gap-3">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-rose-wash text-rose-deep">
          <Handshake size={18} aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-ink">Brand collaboration</p>
          <p className="mt-1 text-xs text-muted">{formatINR(item.price_paise)}</p>
        </div>
      </div>
      <Badge tone={statusTone(item.status)}>{displayStatus(item.status)}</Badge>
    </Link>
  );
}

export default function CreatorOverviewPage() {
  const { user } = useUser();
  const profileQuery = useMyProfile();
  const collaborationsQuery = useCollaborations();
  const profile = profileQuery.data?.creator;
  const collaborations = collaborationsQuery.data ?? [];
  const active = collaborations.filter(
    (item) => !["completed", "cancelled"].includes(item.status.toLowerCase()),
  );
  const completed = collaborations.filter(
    (item) => item.status.toLowerCase() === "completed",
  );
  const paidEarnings = collaborations
    .filter((item) => item.payout_status.toLowerCase() === "paid")
    .reduce((sum, item) => sum + item.price_paise, 0);
  const firstName =
    formatDisplayText(profile?.display_name || user?.firstName || "Creator")
      .split(/\s+/)[0] || "Creator";
  const completion = profile?.profile_completion?.percent ?? 0;
  const checklist = [
    { label: "Add a profile photo", complete: Boolean(profile?.avatar_file_id) },
    { label: "Add a portfolio link", complete: Boolean(profile?.portfolio_links.length) },
    { label: "Set your starting rate", complete: profile?.starting_rate_paise != null },
  ];

  if (profileQuery.isLoading || collaborationsQuery.isLoading) {
    return <LoadingState label="Getting your creator space ready…" />;
  }
  if (profileQuery.isError || collaborationsQuery.isError) {
    return (
      <ErrorState
        description="We couldn’t load your dashboard just now."
        onRetry={() => {
          void profileQuery.refetch();
          void collaborationsQuery.refetch();
        }}
      />
    );
  }

  return (
    <div className="space-y-8">
      <header className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold text-rose-deep">Your creator space</p>
          <h1 className="mt-1 font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
            Hey {firstName} <span aria-hidden="true">👋</span>
          </h1>
          <p className="mt-2 text-sm leading-6 text-muted">
            Your next great brand partnership starts with a profile that feels like you.
          </p>
        </div>
        <Link
          href="/creator/profile"
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-line bg-white px-4 text-sm font-semibold text-ink transition hover:border-rose hover:bg-rose-wash"
        >
          <UserRound size={16} aria-hidden="true" /> View profile
        </Link>
      </header>

      <Card className="overflow-hidden border-rose-pale bg-[linear-gradient(115deg,#FFF8F5_0%,#FFFFFF_58%,#F7F1EB_100%)]">
        <CardContent className="flex flex-col gap-5 p-5 sm:flex-row sm:items-center sm:gap-7 sm:p-7">
          <ProgressRing value={completion} size={82} strokeWidth={8} />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-display text-xl font-semibold text-ink">Make your profile stand out</h2>
              <Badge tone={completion >= 100 ? "success" : "info"}>{completion}% complete</Badge>
            </div>
            <p className="mt-1 text-sm text-muted">
              A complete media kit helps brands understand your style and work.
            </p>
            <ul className="mt-4 grid gap-2 sm:grid-cols-3">
              {checklist.map((item) => (
                <li key={item.label}>
                  <Link
                    href="/creator/profile"
                    className="flex min-h-11 items-center gap-2 rounded-xl bg-white/80 px-3 text-sm text-ink-soft transition hover:bg-white hover:text-rose-deep"
                  >
                    <span
                      className={`grid h-5 w-5 shrink-0 place-items-center rounded-full text-xs font-bold ${
                        item.complete ? "bg-sage-wash text-sage" : "bg-cream-deep text-muted"
                      }`}
                      aria-hidden="true"
                    >
                      {item.complete ? "✓" : "·"}
                    </span>
                    <span className={item.complete ? "text-muted line-through" : ""}>{item.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <Link
            href="/creator/profile"
            className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl px-3 text-sm font-semibold text-rose-deep transition hover:bg-rose-wash"
          >
            Edit profile <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </CardContent>
      </Card>

      <section aria-label="Your creator stats" className="-mx-4 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0">
        <div className="flex min-w-max gap-3 sm:grid sm:min-w-0 sm:grid-cols-2 lg:grid-cols-4">
          <StatTile label="Active collabs" value={active.length} icon={Handshake} detail="Projects in progress" />
          <StatTile label="Completed" value={completed.length} icon={Sparkles} detail="Finished projects" />
          <StatTile label="Paid earnings" value={formatINR(paidEarnings)} icon={CircleDollarSign} detail="From paid collaborations" />
          <StatTile label="Total collaborations" value={collaborations.length} icon={Clock3} detail="All your projects" />
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex items-end justify-between gap-3">
          <div>
            <p className="text-sm font-semibold text-rose-deep">Your current work</p>
            <h2 className="mt-1 font-display text-2xl font-semibold text-ink">Active collaborations</h2>
          </div>
          <Link href="/creator/collaborations" className="inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-rose-deep hover:text-[#963D4B]">
            See all <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </div>
        {active.length ? (
          <ul className="grid gap-3 md:grid-cols-2">
            {active.slice(0, 4).map((item) => (
              <li key={item.id}><CollaborationRow item={item} /></li>
            ))}
          </ul>
        ) : (
          <EmptyState
            title="Your next collab starts with a great profile"
            description="When a brand starts a collaboration, you’ll find its brief, deadlines and payout here. Make your profile easy for brands to discover."
            action={
              <Link href="/creator/profile" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-rose-deep px-4 text-sm font-semibold text-white transition hover:bg-[#963D4B]">
                Finish your profile <ArrowRight size={15} aria-hidden="true" />
              </Link>
            }
          />
        )}
      </section>
    </div>
  );
}
