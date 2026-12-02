"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowUpRight, MapPin, UsersRound } from "lucide-react";
import {
  useAcceptApplication,
  useCampaignApplicationsForCampaigns,
  useCampaigns,
  useCreator,
  useRejectApplication,
} from "@/lib/api/queries";
import type { Application, Campaign } from "@/lib/api/types";
import { publicFileUrl } from "@/lib/api/client";
import { LoadingState } from "@/components/states/LoadingState";
import { ErrorState } from "@/components/states/ErrorState";
import { EmptyState } from "@/components/states/EmptyState";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { formatDisplayText } from "@/lib/format-text";
import { formatINR } from "@/lib/money";
import { useToast } from "@/components/ui/toast";

function BrandApplicationCard({
  application,
  campaign,
}: {
  application: Application;
  campaign: Campaign;
}) {
  const creatorQuery = useCreator(application.creator_id);
  const accept = useAcceptApplication();
  const reject = useRejectApplication();
  const { push } = useToast();
  const [working, setWorking] = React.useState(false);
  const creator = creatorQuery.data;
  const name = formatDisplayText(creator?.display_name) || "Creator";
  const followerCounts = creator?.social_handles
    .map((social) => social.follower_count)
    .filter((count): count is number => typeof count === "number");
  const followers =
    followerCounts && followerCounts.length ? Math.max(...followerCounts) : null;
  const canDecide = ["submitted", "shortlisted", "invited"].includes(
    application.status,
  );

  async function decide(action: "accept" | "reject") {
    setWorking(true);
    try {
      if (action === "accept") await accept.mutateAsync(application.id);
      else await reject.mutateAsync(application.id);
      push({
        title: action === "accept" ? "Creator accepted" : "Application declined",
        description: `${name} · ${campaign.title}`,
        tone: "success",
      });
    } catch (error) {
      push({
        title: "Could not update application",
        description:
          error instanceof Error ? error.message : "Please try again.",
        tone: "error",
      });
    } finally {
      setWorking(false);
    }
  }

  return (
    <Card className="border-line shadow-soft">
      <CardContent className="flex h-full flex-col p-5">
        <div className="flex items-start gap-3">
          <Avatar
            initials={name.slice(0, 1)}
            imageUrl={
              creator?.avatar_file_id
                ? publicFileUrl(creator.avatar_file_id)
                : null
            }
            alt={`${name} profile photo`}
            className="h-14 w-14 text-base"
          />
          <div className="min-w-0 flex-1">
            <h2 className="truncate font-display text-lg font-semibold text-ink">
              {name}
            </h2>
            <p className="mt-0.5 truncate text-xs text-muted">
              {campaign.title}
            </p>
            {creator ? (
              <p className="mt-1 flex items-center gap-1 text-xs text-muted">
                <MapPin size={13} aria-hidden="true" />
                {[creator.city, creator.state]
                  .filter(Boolean)
                  .map(formatDisplayText)
                  .join(", ") || "Location not listed"}
              </p>
            ) : creatorQuery.isError ? (
              <p className="mt-1 text-xs text-[#8F2935]">
                Creator profile could not be loaded.
              </p>
            ) : (
              <p className="mt-1 text-xs text-muted">Loading creator profile…</p>
            )}
          </div>
          <Badge
            tone={
              application.status === "accepted"
                ? "success"
                : application.status === "rejected"
                  ? "danger"
                  : application.status === "shortlisted"
                    ? "warning"
                    : "neutral"
            }
          >
            {formatDisplayText(application.status)}
          </Badge>
        </div>

        {creator ? (
          <>
            <div className="mt-4 flex flex-wrap gap-1.5">
              {creator.niches.slice(0, 4).map((niche) => (
                <Badge key={niche}>{formatDisplayText(niche)}</Badge>
              ))}
            </div>
            <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-xs text-muted">
              {followers != null ? (
                <span className="inline-flex items-center gap-1">
                  <UsersRound size={14} aria-hidden="true" />
                  {followers.toLocaleString("en-IN")} followers
                </span>
              ) : null}
              {creator.languages.length ? (
                <span>{creator.languages.map(formatDisplayText).join(", ")}</span>
              ) : null}
              {creator.starting_rate_paise != null ? (
                <span>From {formatINR(creator.starting_rate_paise)}</span>
              ) : null}
            </div>
          </>
        ) : null}

        {application.pitch ? (
          <p className="mt-4 line-clamp-3 text-sm leading-6 text-ink-soft">
            {application.pitch}
          </p>
        ) : null}
        <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4 mt-5">
          <Link
            href={`/creators/${application.creator_id}`}
            className="inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-rose-deep hover:underline"
          >
            View media kit <ArrowUpRight size={14} aria-hidden="true" />
          </Link>
          {canDecide ? (
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={working}
                onClick={() => void decide("reject")}
              >
                Decline
              </Button>
              <Button
                size="sm"
                disabled={working}
                onClick={() => void decide("accept")}
              >
                {working ? "Updating…" : "Accept"}
              </Button>
            </div>
          ) : null}
        </div>
      </CardContent>
    </Card>
  );
}

export default function BrandApplicationsPage() {
  const campaignsQuery = useCampaigns({ page: 1, page_size: 50 });
  const campaigns = campaignsQuery.data?.items ?? [];
  const applicationQueries = useCampaignApplicationsForCampaigns(
    campaigns.map((campaign) => campaign.id),
  );
  const [filter, setFilter] = React.useState("all");

  if (campaignsQuery.isLoading) return <LoadingState />;
  if (campaignsQuery.isError) {
    return <ErrorState onRetry={() => campaignsQuery.refetch()} />;
  }
  if (applicationQueries.some((query) => query.isLoading)) {
    return <LoadingState label="Loading applications" />;
  }
  if (applicationQueries.some((query) => query.isError)) {
    return (
      <ErrorState
        description="Could not load campaign applications."
        onRetry={() => {
          applicationQueries.forEach((query) => void query.refetch());
        }}
      />
    );
  }

  const applications = applicationQueries.flatMap((query) => query.data ?? []);
  const campaignsById = new Map(campaigns.map((campaign) => [campaign.id, campaign]));
  const pending = applications.filter((application) =>
    ["submitted", "shortlisted", "invited"].includes(application.status),
  );
  const filtered =
    filter === "all"
      ? applications
      : filter === "pending"
        ? pending
        : applications.filter((application) => application.status === filter);

  return (
    <div className="flex flex-col gap-6">
      <header>
        <p className="text-sm font-semibold text-rose-deep">Your creator inbox</p>
        <h1 className="mt-1 font-display text-3xl font-semibold text-ink">
          Applications
        </h1>
        <p className="mt-2 text-sm leading-6 text-muted">
          Review creator pitches and portfolios, then choose who to collaborate with.
        </p>
      </header>

      {applications.length === 0 ? (
        <EmptyState
          title="Your next creator partner is on the way"
          description="Applications arrive here when creators respond to your open campaign briefs."
          action={
            <Link
              href="/brand/campaigns/new"
              className="inline-flex min-h-11 items-center justify-center rounded-xl bg-rose-deep px-4 text-sm font-semibold text-white hover:bg-[#a44754]"
            >
              Create a campaign
            </Link>
          }
        />
      ) : (
        <>
          <Tabs value={filter} defaultValue="all" onValueChange={setFilter}>
            <TabsList aria-label="Filter applications by status">
              <TabsTrigger value="all">All ({applications.length})</TabsTrigger>
              <TabsTrigger value="pending">Pending ({pending.length})</TabsTrigger>
              {["accepted", "rejected"].map((status) => (
                <TabsTrigger key={status} value={status}>
                  {formatDisplayText(status)} ({applications.filter((app) => app.status === status).length})
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
          {filtered.length ? (
            <ul className="grid gap-4 lg:grid-cols-2">
              {filtered.map((application) => {
                const campaign = campaignsById.get(application.campaign_id);
                return campaign ? (
                  <li key={application.id}>
                    <BrandApplicationCard
                      application={application}
                      campaign={campaign}
                    />
                  </li>
                ) : null;
              })}
            </ul>
          ) : (
            <EmptyState
              title={`No ${filter} applications`}
              description="Choose another status to see more creator responses."
            />
          )}
        </>
      )}
    </div>
  );
}
