"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  BriefcaseBusiness,
  Check,
  FileCheck2,
  Handshake,
  MapPin,
  Megaphone,
  Store,
  UsersRound,
} from "lucide-react";
import {
  useAcceptApplication,
  useCampaignApplicationsForCampaigns,
  useCampaigns,
  useCollaborations,
  useCreator,
  useMyProfile,
  useRejectApplication,
} from "@/lib/api/queries";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LoadingState } from "@/components/states/LoadingState";
import { ErrorState } from "@/components/states/ErrorState";
import { EmptyState } from "@/components/states/EmptyState";
import { Badge } from "@/components/ui/badge";
import { Avatar } from "@/components/ui/avatar";
import { ProgressRing } from "@/components/ui/ProgressRing";
import { StatTile } from "@/components/ui/StatTile";
import { publicFileUrl } from "@/lib/api/client";
import { formatINR } from "@/lib/money";
import { useToast } from "@/components/ui/toast";
import { formatDisplayText } from "@/lib/format-text";

function ApplicationPreview({
  application,
}: {
  application: {
    id: string;
    creator_id: string;
    status: string;
    proposed_price_paise: number | null;
  };
}) {
  const creatorQuery = useCreator(application.creator_id);
  const accept = useAcceptApplication();
  const reject = useRejectApplication();
  const { push } = useToast();
  const creator = creatorQuery.data;

  if (creatorQuery.isLoading) {
    return <div className="h-20 animate-pulse rounded-2xl bg-cream-deep" />;
  }
  if (creatorQuery.isError || !creator) return null;
  const loadedCreator = creator;
  const followers = creator.social_handles
    .map((social) => social.follower_count)
    .filter((count): count is number => typeof count === "number");
  const followerCount = followers.length ? Math.max(...followers) : null;
  const canDecide = ["submitted", "shortlisted", "invited"].includes(application.status);

  async function decide(action: "accept" | "reject") {
    try {
      if (action === "accept") {
        await accept.mutateAsync(application.id);
        push({ title: "Application accepted", description: loadedCreator.display_name ?? undefined, tone: "success" });
      } else {
        await reject.mutateAsync(application.id);
        push({ title: "Application declined", description: loadedCreator.display_name ?? undefined, tone: "info" });
      }
    } catch (error) {
      push({
        title: "Could not update application",
        description: error instanceof Error ? error.message : "Try again in a moment.",
        tone: "error",
      });
    }
  }

  return (
    <div className="flex flex-col gap-3 rounded-2xl bg-cream p-4 sm:flex-row sm:items-center">
      <Link href={`/creators/${creator.id}`} className="flex min-w-0 flex-1 items-center gap-3">
        <Avatar
          initials={creator.display_name?.slice(0, 1).toUpperCase() ?? "C"}
          imageUrl={creator.avatar_file_id ? publicFileUrl(creator.avatar_file_id) : null}
          alt={`${creator.display_name ?? "Creator"} profile photo`}
          className="h-12 w-12"
        />
        <span className="min-w-0">
          <span className="block truncate text-sm font-semibold text-ink">
            {creator.display_name ?? "Creator"}
          </span>
          <span className="mt-1 block truncate text-xs text-muted">
            {creator.niches.slice(0, 2).join(" · ") || "Creator application"}
            {followerCount != null ? ` · ${followerCount.toLocaleString("en-IN")} followers` : ""}
          </span>
          {application.proposed_price_paise != null ? (
            <span className="mt-1 block text-xs font-medium text-sage">
              Quote {formatINR(application.proposed_price_paise)}
            </span>
          ) : null}
        </span>
      </Link>
      {canDecide ? (
        <div className="flex gap-2">
          <button
            type="button"
            disabled={accept.isPending || reject.isPending}
            onClick={() => void decide("reject")}
            className="min-h-11 flex-1 rounded-xl border border-line px-3 text-xs font-semibold text-muted hover:bg-white disabled:opacity-50 sm:flex-none"
          >
            Pass
          </button>
          <button
            type="button"
            disabled={accept.isPending || reject.isPending}
            onClick={() => void decide("accept")}
            className="inline-flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-xl bg-sage px-3 text-xs font-semibold text-white hover:bg-[#243D2F] disabled:opacity-50 sm:flex-none"
          >
            <Check size={14} aria-hidden="true" /> Accept
          </button>
        </div>
      ) : (
        <Badge tone={application.status === "accepted" ? "success" : "neutral"}>
          {application.status}
        </Badge>
      )}
    </div>
  );
}

export default function BrandOverviewPage() {
  const campaignsQuery = useCampaigns({ page: 1, page_size: 20 });
  const collaborationsQuery = useCollaborations();
  const profileQuery = useMyProfile();
  const campaigns = campaignsQuery.data?.items ?? [];
  const campaignIds = campaigns.map((campaign) => campaign.id);
  const applicationQueries = useCampaignApplicationsForCampaigns(campaignIds);

  if (
    campaignsQuery.isLoading ||
    collaborationsQuery.isLoading ||
    profileQuery.isLoading
  ) {
    return <LoadingState />;
  }
  if (
    campaignsQuery.isError ||
    collaborationsQuery.isError ||
    profileQuery.isError ||
    applicationQueries.some((query) => query.isError)
  ) {
    return (
      <ErrorState
        description="Could not load your brand home."
        onRetry={() => {
          void campaignsQuery.refetch();
          void collaborationsQuery.refetch();
          void profileQuery.refetch();
          applicationQueries.forEach((query) => void query.refetch());
        }}
      />
    );
  }

  const profile = profileQuery.data?.brand;
  const visibleCampaigns = campaigns.filter((campaign) => campaign.status !== "archived");
  const openCampaigns = visibleCampaigns.filter((campaign) => campaign.status === "open");
  const collaborations = collaborationsQuery.data ?? [];
  const activeCollaborations = collaborations.filter(
    (item) => !["completed", "cancelled"].includes(item.status),
  );
  const applications = applicationQueries.flatMap((query) => query.data ?? []);
  const pendingApplications = applications.filter((item) =>
    ["submitted", "shortlisted", "invited"].includes(item.status),
  );
  const spend = collaborations
    .filter((item) => item.funding_status === "funding_confirmed")
    .reduce((sum, item) => sum + item.price_paise, 0);
  const profileChecks = [
    { label: "Add your brand logo", done: Boolean(profile?.logo_file_id), icon: Store },
    { label: "Share your brand story", done: Boolean(profile?.description), icon: FileCheck2 },
    { label: "Choose your category", done: Boolean(profile?.industry), icon: BriefcaseBusiness },
    { label: "Add your website", done: Boolean(profile?.website), icon: ArrowRight },
  ];
  const profileCompletion = Math.round(
    (profileChecks.filter((item) => item.done).length / profileChecks.length) * 100,
  );
  const newestApplications = [...pendingApplications]
    .sort((a, b) => b.created_at.localeCompare(a.created_at))
    .slice(0, 3);

  return (
    <div className="flex flex-col gap-7">
      <header className="relative overflow-hidden rounded-[26px] border border-[#F3D9D5] bg-[linear-gradient(112deg,#FFF8F5_0%,#FDEBE7_52%,#F4F0E9_100%)] px-5 py-7 sm:px-8 sm:py-9">
        <div className="absolute -right-10 -top-20 h-60 w-60 rounded-full bg-white/40 blur-2xl" aria-hidden="true" />
        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-semibold text-rose-deep">Your brand space</p>
            <h1 className="mt-2 font-display text-3xl font-semibold leading-tight text-ink sm:text-[38px]">
              Welcome, {formatDisplayText(profile?.company_name) || "brand"}!
            </h1>
            <p className="mt-2 max-w-xl text-sm leading-6 text-ink-soft">
              Meet creators who bring your beauty story to life.
            </p>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row">
            <Link
              href="/brand/creators"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-white/80 bg-white/75 px-4 text-sm font-semibold text-ink hover:bg-white"
            >
              <UsersRound size={16} aria-hidden="true" /> Discover creators
            </Link>
            <Link
              href="/brand/campaigns/new"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-rose-deep px-4 text-sm font-semibold text-white shadow-soft hover:bg-[#a44754]"
            >
              <Megaphone size={16} aria-hidden="true" /> Create campaign
            </Link>
          </div>
        </div>
      </header>

      {profile && profileCompletion < 100 ? (
        <Card className="border-line shadow-soft">
          <CardContent className="flex flex-col gap-5 p-5 sm:flex-row sm:items-center sm:p-6">
            <ProgressRing value={profileCompletion} size={80} strokeWidth={8} />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="font-display text-xl font-semibold text-ink">
                  Give creators the full picture
                </h2>
                <span className="text-xs text-muted">{profileCompletion}% complete</span>
              </div>
              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                {profileChecks.map(({ label, done, icon: Icon }) => (
                  <Link
                    key={label}
                    href="/brand/profile"
                    className="flex min-h-11 items-center gap-2 rounded-xl bg-cream px-3 text-xs font-medium text-ink-soft hover:bg-rose-wash"
                  >
                    <Icon size={15} className={done ? "text-sage" : "text-rose-deep"} aria-hidden="true" />
                    {label}{done ? <span className="sr-only">complete</span> : null}
                  </Link>
                ))}
              </div>
            </div>
            <Link
              href="/brand/profile"
              className="inline-flex min-h-11 items-center justify-center rounded-xl border border-line px-4 text-sm font-semibold text-ink hover:bg-rose-wash"
            >
              Complete profile
            </Link>
          </CardContent>
        </Card>
      ) : null}

      <section aria-label="Brand activity">
        <div className="dashboard-scrollbar -mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
          <div className="flex w-max gap-3 pb-2 sm:grid sm:w-full sm:grid-cols-2 lg:grid-cols-4">
            <StatTile label="Active campaigns" value={openCampaigns.length} icon={Megaphone} />
            <StatTile label="Applications received" value={applications.length} icon={FileCheck2} />
            <StatTile label="Active collabs" value={activeCollaborations.length} icon={Handshake} />
            <StatTile label="Funded spend" value={formatINR(spend)} icon={BriefcaseBusiness} />
          </div>
        </div>
      </section>

      <section aria-labelledby="brand-campaigns">
        <div className="mb-4 flex items-end justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-rose-deep">Move your brief forward</p>
            <h2 id="brand-campaigns" className="mt-1 font-display text-2xl font-semibold text-ink">
              Your campaigns
            </h2>
          </div>
          <Link href="/brand/campaigns" className="inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-rose-deep hover:underline">
            All campaigns <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </div>
        {visibleCampaigns.length ? (
          <div className="grid gap-3 md:grid-cols-2">
            {visibleCampaigns.slice(0, 4).map((campaign) => {
              const applicationIndex = campaignIds.indexOf(campaign.id);
              const count = applicationQueries[applicationIndex]?.data?.length;
              return (
                <Card key={campaign.id} className="border-line shadow-soft">
                  <CardContent className="flex flex-wrap items-center justify-between gap-4 p-4 sm:p-5">
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-rose-wash text-rose-deep">
                        <Megaphone size={18} aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <h3 className="truncate font-semibold text-ink">{campaign.title}</h3>
                        <p className="mt-1 text-xs text-muted">
                          {formatINR(campaign.budget_paise)}
                          {count != null ? ` · ${count} application${count === 1 ? "" : "s"}` : ""}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge tone={campaign.status === "open" ? "success" : "neutral"}>
                        {campaign.status}
                      </Badge>
                      <Link
                        href={`/brand/campaigns/${campaign.id}`}
                        className="inline-flex min-h-11 items-center gap-1 rounded-xl border border-line px-3 text-xs font-semibold text-ink hover:bg-rose-wash"
                      >
                        Manage <ArrowRight size={14} aria-hidden="true" />
                      </Link>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        ) : (
          <EmptyState
            title="Your first campaign starts with a brief"
            description="Tell creators what you are making, what content you need and the budget you have in mind."
            action={
              <Link href="/brand/campaigns/new" className="inline-flex min-h-11 items-center rounded-xl bg-rose-deep px-4 text-sm font-semibold text-white">
                Create your first campaign
              </Link>
            }
          />
        )}
      </section>

      <section aria-labelledby="brand-inbox">
        <div className="mb-4 flex items-end justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-rose-deep">Fresh from the community</p>
            <h2 id="brand-inbox" className="mt-1 font-display text-2xl font-semibold text-ink">
              Applications inbox
            </h2>
          </div>
          <Link href="/brand/applications" className="inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-rose-deep hover:underline">
            Review all <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </div>
        {newestApplications.length ? (
          <Card className="border-line shadow-soft">
            <CardContent className="flex flex-col gap-3 p-4 sm:p-5">
              {newestApplications.map((application) => (
                <ApplicationPreview key={application.id} application={application} />
              ))}
            </CardContent>
          </Card>
        ) : (
          <EmptyState
            title="No applications yet"
            description="When creators apply to your campaigns, their profile and pitch will show up here."
            action={
              <Link href="/brand/campaigns/new" className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-sage px-4 text-sm font-semibold text-white hover:bg-[#243D2F]">
                <Megaphone size={15} aria-hidden="true" /> Post a campaign
              </Link>
            }
          />
        )}
      </section>

      <section aria-labelledby="brand-collabs">
        <div className="mb-4 flex items-end justify-between gap-3">
          <h2 id="brand-collabs" className="font-display text-2xl font-semibold text-ink">
            Collaborations in motion
          </h2>
          <Link href="/brand/collaborations" className="text-sm font-semibold text-rose-deep hover:underline">
            View all
          </Link>
        </div>
        {activeCollaborations.length ? (
          <div className="grid gap-3 md:grid-cols-2">
            {activeCollaborations.slice(0, 4).map((collaboration) => (
              <Link key={collaboration.id} href={`/brand/collaborations/${collaboration.id}`}>
                <Card className="border-line shadow-soft transition duration-180 hover:shadow-lift">
                  <CardContent className="flex items-center justify-between gap-3 p-4">
                    <div className="flex items-center gap-3">
                      <span className="grid h-10 w-10 place-items-center rounded-2xl bg-sage-wash text-sage">
                        <Handshake size={17} aria-hidden="true" />
                      </span>
                      <span>
                        <span className="block text-sm font-semibold text-ink">
                          Collaboration {collaboration.id.slice(0, 8)}
                        </span>
                        <span className="mt-1 block text-xs text-muted">{formatINR(collaboration.price_paise)}</span>
                      </span>
                    </div>
                    <Badge>{collaboration.status}</Badge>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        ) : (
          <EmptyState
            title="Your next creator partnership starts here"
            description="Explore creator media kits or post a brief to meet the right collaborator."
            action={
              <Link href="/brand/creators" className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-line px-4 text-sm font-semibold text-ink hover:bg-rose-wash">
                <UsersRound size={15} aria-hidden="true" /> Discover creators
              </Link>
            }
          />
        )}
      </section>

      {profile ? (
        <Card className="border-line bg-white shadow-soft">
          <CardHeader>
            <CardTitle className="font-display text-xl">Brand profile</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-4 pt-4 sm:flex-row sm:items-center">
            {profile.logo_file_id ? (
              <Image
                src={publicFileUrl(profile.logo_file_id)}
                alt={`${profile.company_name ?? "Brand"} logo`}
                width={64}
                height={64}
                unoptimized
                className="h-16 w-16 rounded-2xl border border-line bg-white object-cover"
              />
            ) : (
              <span className="grid h-16 w-16 place-items-center rounded-2xl bg-rose-wash text-rose-deep">
                <Store size={23} aria-hidden="true" />
              </span>
            )}
            <div className="min-w-0 flex-1">
              <h3 className="font-display text-xl font-semibold text-ink">
                {profile.company_name || "Your brand"}
              </h3>
              <p className="mt-1 text-sm text-muted">
                {[profile.industry, profile.city, profile.state].filter(Boolean).join(" · ") || "Add your brand category and location"}
              </p>
            </div>
            <Link href="/brand/profile" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-line px-4 text-sm font-semibold text-ink hover:bg-rose-wash">
              Edit profile <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
}
