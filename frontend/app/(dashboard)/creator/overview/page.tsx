"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Camera,
  CircleDollarSign,
  FileCheck2,
  Handshake,
  ImagePlus,
  MapPin,
  Megaphone,
  Sparkles,
} from "lucide-react";
import {
  useCampaigns,
  useCollaborations,
  useMyApplications,
  useMyProfile,
  usePublicBrand,
  useFoundingSpots,
} from "@/lib/api/queries";
import { Card, CardContent } from "@/components/ui/card";
import { LoadingState } from "@/components/states/LoadingState";
import { ErrorState } from "@/components/states/ErrorState";
import { EmptyState } from "@/components/states/EmptyState";
import { Badge } from "@/components/ui/badge";
import { Avatar } from "@/components/ui/avatar";
import { CampaignCard } from "@/components/ui/CampaignCard";
import { ProgressRing } from "@/components/ui/ProgressRing";
import { FoundingBadge } from "@/components/ui/FoundingBadge";
import { useToast } from "@/components/ui/toast";
import { StatTile } from "@/components/ui/StatTile";
import { publicFileUrl } from "@/lib/api/client";
import { formatINR } from "@/lib/money";
import { formatDisplayText } from "@/lib/format-text";
import type { Campaign } from "@/lib/api/types";
import { getProfileCompletion } from "@/lib/profile-completion";

function CampaignPreview({ campaign }: { campaign: Campaign }) {
  const brand = usePublicBrand(campaign.brand_id);
  const profile = useMyProfile().data?.creator;
  return (
    <CampaignCard
      campaign={campaign}
      isFoundingCreator={Boolean(profile?.is_founding_creator)}
      brandName={brand.data?.company_name}
      brandImage={
        brand.data?.logo_file_id ? publicFileUrl(brand.data.logo_file_id) : null
      }
    />
  );
}

function collaborationLabel(status: string, payout: string) {
  if (payout === "paid") return "Paid";
  if (["in_review", "review"].includes(status)) return "Under review";
  if (["funded", "in_progress"].includes(status)) return "In progress";
  return "Awaiting content";
}

export default function CreatorOverviewPage() {
  const profileQuery = useMyProfile();
  const collabsQuery = useCollaborations();
  const appsQuery = useMyApplications();
  const campaignsQuery = useCampaigns({ page: 1, page_size: 4 });
  const foundingSpotsQuery = useFoundingSpots();
  const { push } = useToast();

  React.useEffect(() => {
    const profile = profileQuery.data?.creator;
    if (!profile?.is_founding_creator || !profile.founding_number) return;
    const toastKey = `collably-founding-toast-${profile.id}`;
    if (window.localStorage.getItem(toastKey)) return;
    window.localStorage.setItem(toastKey, "shown");
    push({
      title: `You're Founding Creator #${profile.founding_number}`,
      description: "You’ll get early access when brands join.",
      tone: "success",
    });
  }, [profileQuery.data?.creator, push]);

  if (
    profileQuery.isLoading ||
    collabsQuery.isLoading ||
    appsQuery.isLoading ||
    campaignsQuery.isLoading
  ) {
    return <LoadingState />;
  }
  if (
    profileQuery.isError ||
    collabsQuery.isError ||
    appsQuery.isError ||
    campaignsQuery.isError
  ) {
    return (
      <ErrorState
        description="Could not load your creator home."
        onRetry={() => {
          void profileQuery.refetch();
          void collabsQuery.refetch();
          void appsQuery.refetch();
          void campaignsQuery.refetch();
        }}
      />
    );
  }

  const profile = profileQuery.data?.creator;
  if (!profile || !profile.is_onboarded) {
    return <LoadingState label="Taking you to profile setup" />;
  }

  const applications = appsQuery.data ?? [];
  const collaborations = collabsQuery.data ?? [];
  const activeCollaborations = collaborations.filter(
    (item) => !["completed", "cancelled"].includes(item.status),
  );
  const paidTotal = collaborations
    .filter((item) => item.payout_status === "paid")
    .reduce((sum, item) => sum + item.price_paise, 0);
  const campaigns = (campaignsQuery.data?.items ?? []).filter(
    (item) => item.status === "open",
  );
  const completion = getProfileCompletion(profile);
  const checks = [
    { label: "Add a profile photo", icon: Camera },
    { label: "Add your display name", icon: Camera },
    { label: "Add a short bio", icon: Camera },
    { label: "Choose at least one niche", icon: Sparkles },
    { label: "Choose at least one language", icon: Sparkles },
    { label: "Add your Instagram handle", icon: Camera },
    { label: "Add at least one portfolio link", icon: ImagePlus },
  ];
  const firstName =
    formatDisplayText(profile.display_name).trim().split(/\s+/)[0] || "Creator";
  const location = [profile.city, profile.state].filter(Boolean).join(", ");

  return (
    <div className="flex flex-col gap-7">
      <header className="relative overflow-hidden rounded-[26px] border border-[#F3D9D5] bg-[linear-gradient(112deg,#FFF8F5_0%,#FDEBE7_52%,#F4F0E9_100%)] px-5 py-7 sm:px-8 sm:py-9">
        <div className="absolute -right-10 -top-20 h-60 w-60 rounded-full bg-white/40 blur-2xl" aria-hidden="true" />
        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <Avatar
              initials={firstName.slice(0, 1)}
              imageUrl={profile.avatar_file_id ? publicFileUrl(profile.avatar_file_id) : null}
              alt={`${profile.display_name ?? "Creator"} profile photo`}
              className="h-[58px] w-[58px] border-2 border-white text-lg shadow-soft"
            />
            <div>
              <p className="text-sm font-semibold text-rose-deep">Your creator space</p>
              <h1 className="mt-1 font-display text-3xl font-semibold leading-tight text-ink sm:text-[38px]">
                Hey {firstName} <span aria-hidden="true">👋</span>
              </h1>
              <p className="mt-2 max-w-xl text-sm leading-6 text-ink-soft">
                Build your profile and explore opportunities as brands join.
              </p>
              {profile.is_founding_creator && profile.founding_number ? (
                <div className="mt-3">
                  <FoundingBadge number={profile.founding_number} size="md" />
                </div>
              ) : null}
              {location ? (
                <p className="mt-2 inline-flex items-center gap-1.5 text-xs text-muted">
                  <MapPin size={14} aria-hidden="true" /> {location}
                </p>
              ) : null}
            </div>
          </div>
          <Link
            href="/creator/campaigns"
            className="inline-flex min-h-12 items-center justify-center gap-2 self-start rounded-xl bg-rose-deep px-5 text-sm font-semibold text-white shadow-soft transition duration-180 hover:bg-[#a44754] sm:self-center"
          >
            Browse campaigns <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
      </header>

      {!profile.is_founding_creator ? (
      <section id="founding-creator" aria-labelledby="profile-completion-title">
        <Card className="overflow-hidden border-line bg-white shadow-soft">
          <CardContent className="flex flex-col gap-5 p-5 sm:flex-row sm:items-center sm:gap-7 sm:p-6">
            {foundingSpotsQuery.data?.spots_left !== 0 ? (
              <ProgressRing value={completion.percent} size={86} strokeWidth={8} />
            ) : null}
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 id="profile-completion-title" className="font-display text-xl font-semibold text-ink">
                  {foundingSpotsQuery.data?.spots_left === 0
                    ? "Founding spots are full"
                    : `Founding spots left: ${foundingSpotsQuery.data?.spots_left ?? "—"}/${foundingSpotsQuery.data?.limit ?? 100}. Complete your profile to claim yours`}
                </h2>
                {foundingSpotsQuery.data?.spots_left !== 0 ? (
                  <span className="text-xs font-medium text-muted">{completion.percent}% complete</span>
                ) : null}
              </div>
              {foundingSpotsQuery.data?.spots_left !== 0 ? (
              <>
              <p className="mt-1 text-sm leading-6 text-muted">
                Complete the items below to be considered for a Founding Creator spot.
              </p>
              <ul className="mt-4 grid gap-2 sm:grid-cols-2">
                {checks.filter(({ label }) => completion.missingItems.some((item) => item === label)).map(({ label, icon: Icon }) => (
                  <li key={label}>
                    <Link
                      href="/creator/profile"
                      className="flex min-h-11 items-center gap-2 rounded-xl bg-cream px-3 text-xs font-medium text-ink-soft transition-colors hover:bg-rose-wash"
                    >
                      <Icon size={15} className="text-rose-deep" aria-hidden="true" />
                      <span>{label}</span>
                    </Link>
                  </li>
                ))}
              </ul>
              </>
              ) : null}
              {foundingSpotsQuery.isError ? (
                <p role="status" className="mt-2 text-sm text-muted">
                  Founding spot availability is temporarily unavailable.
                </p>
              ) : null}
            </div>
            <Link
              href="/creator/profile"
              className="inline-flex min-h-11 items-center justify-center rounded-xl border border-line px-4 text-sm font-semibold text-ink hover:border-rose hover:bg-rose-wash sm:shrink-0"
            >
              Edit profile
            </Link>
          </CardContent>
        </Card>
      </section>
      ) : null}

      <section aria-label="Your creator activity">
        <div className="dashboard-scrollbar -mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
          <div className="flex w-max gap-3 pb-2 sm:grid sm:w-full sm:grid-cols-3">
            <StatTile label="Applications" value={applications.length} icon={FileCheck2} detail="Sent to brands" />
            <StatTile label="Active collabs" value={activeCollaborations.length} icon={Handshake} detail="Work in progress" />
            <StatTile label="Paid out" value={formatINR(paidTotal)} icon={CircleDollarSign} detail="Completed payouts" />
          </div>
        </div>
        <p className="mt-1 text-xs text-muted">
          Profile views are not available in your account metrics yet.
        </p>
      </section>

      <section aria-labelledby="campaigns-for-you">
        <div className="mb-4 flex items-end justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-rose-deep">Made for your next post</p>
            <h2 id="campaigns-for-you" className="mt-1 font-display text-2xl font-semibold text-ink">
              Campaigns for you
            </h2>
          </div>
          <Link href="/creator/campaigns" className="inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-rose-deep hover:underline">
            See all <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </div>
        {campaigns.length ? (
          <div className="dashboard-scrollbar -mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-4 sm:mx-0 sm:grid sm:grid-cols-2 sm:px-0 lg:grid-cols-3">
            {campaigns.slice(0, 5).map((campaign) => (
              <div className="snap-start" key={campaign.id}>
                <CampaignPreview campaign={campaign} />
              </div>
            ))}
          </div>
        ) : (
          <EmptyState
            title={profile.is_founding_creator ? "No campaigns are open right now" : "No campaigns are open right now"}
            description={
              profile.is_founding_creator
                ? "You'll get first access when brands post campaigns."
                : "There are no open campaigns right now. You can polish your profile while you wait."
            }
            action={
              <Link href="/creator/profile" className="inline-flex min-h-11 items-center rounded-xl bg-rose-deep px-4 text-sm font-semibold text-white">
                Polish your profile
              </Link>
            }
          />
        )}
      </section>

      <section aria-labelledby="collaborations-title">
        <div className="mb-4 flex items-end justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-rose-deep">Your work, in motion</p>
            <h2 id="collaborations-title" className="mt-1 font-display text-2xl font-semibold text-ink">
              Active collaborations
            </h2>
          </div>
          <Link href="/creator/collaborations" className="inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-rose-deep hover:underline">
            View all <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </div>
        {activeCollaborations.length ? (
          <Card className="border-line shadow-soft">
            <ul className="divide-y divide-line px-5">
              {activeCollaborations.slice(0, 4).map((collaboration) => (
                <li key={collaboration.id} className="flex items-center justify-between gap-4 py-4">
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-sage-wash text-sage">
                      <Sparkles size={17} aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-ink">
                        Collaboration {collaboration.id.slice(0, 8)}
                      </p>
                      <p className="mt-1 text-xs text-muted">{formatINR(collaboration.price_paise)}</p>
                    </div>
                  </div>
                  <Badge tone={collaboration.payout_status === "paid" ? "success" : "info"}>
                    {collaborationLabel(collaboration.status, collaboration.payout_status)}
                  </Badge>
                </li>
              ))}
            </ul>
          </Card>
        ) : (
          <EmptyState
            title="No collabs yet"
            description="Apply to 3 campaigns to get started. Your brief, deliverables and payment status will live here."
            action={
              <Link href="/creator/campaigns" className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-rose-deep px-4 text-sm font-semibold text-white">
                <Megaphone size={16} aria-hidden="true" /> Browse campaigns
              </Link>
            }
          />
        )}
      </section>
    </div>
  );
}
