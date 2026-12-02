"use client";

import Link from "next/link";
import { ArrowRight, Megaphone, UsersRound } from "lucide-react";
import {
  useCampaigns,
  useCollaborations,
  useMyProfile,
} from "@/lib/api/queries";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LoadingState } from "@/components/states/LoadingState";
import { ErrorState } from "@/components/states/ErrorState";
import { EmptyState } from "@/components/states/EmptyState";
import { Badge } from "@/components/ui/badge";
import { formatINR } from "@/lib/money";

export default function BrandOverviewPage() {
  const campaignsQuery = useCampaigns({ page: 1, page_size: 20 });
  const collaborationsQuery = useCollaborations();
  const profileQuery = useMyProfile();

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
    profileQuery.isError
  ) {
    return (
      <ErrorState
        description="Could not load your brand dashboard."
        onRetry={() => {
          void campaignsQuery.refetch();
          void collaborationsQuery.refetch();
          void profileQuery.refetch();
        }}
      />
    );
  }

  const profile = profileQuery.data?.brand;
  const campaigns = (campaignsQuery.data?.items ?? []).filter(
    (campaign) => campaign.status !== "archived",
  );
  const activeCampaigns = campaigns.filter((campaign) => campaign.status === "open");
  const collaborations = collaborationsQuery.data ?? [];
  const activeCollaborations = collaborations.filter(
    (collaboration) =>
      !["completed", "cancelled"].includes(collaboration.status),
  );
  const pendingDeliverables = activeCollaborations.filter(
    (collaboration) => ["in_review", "in_progress"].includes(collaboration.status),
  );
  const completionChecks = [
    Boolean(profile?.company_name),
    Boolean(profile?.logo_file_id),
    Boolean(profile?.industry),
    Boolean(profile?.description),
    Boolean(profile?.city),
  ];
  const completion = profile
    ? Math.round(
        (completionChecks.filter(Boolean).length / completionChecks.length) * 100,
      )
    : 0;

  return (
    <div className="flex flex-col gap-7">
      <header className="flex flex-col gap-5 rounded-xl border border-[#E4E7DE] bg-white px-5 py-6 sm:flex-row sm:items-end sm:justify-between sm:px-7">
        <div>
          <p className="text-sm font-semibold text-[#52664C]">Brand workspace</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-[#252B25]">
            Welcome to Collably!
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-6 text-[#747A70]">
            Discover creators, explore content opportunities and build meaningful
            collaborations for your brand.
          </p>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row">
          <Link
            href="/brand/creators"
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-md border border-[#E4E7DE] px-4 text-sm font-semibold text-[#344B35] hover:bg-[#F7F7F0]"
          >
            <UsersRound aria-hidden="true" size={16} />
            Discover Creators
          </Link>
          <Link
            href="/brand/campaigns/new"
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-md bg-[#344B35] px-4 text-sm font-semibold text-white hover:bg-[#293D2A]"
          >
            <Megaphone aria-hidden="true" size={16} />
            Create a Campaign
          </Link>
        </div>
      </header>

      {profile && completion < 100 ? (
        <Card className="border-[#E4E7DE] shadow-none">
          <CardContent className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
            <div className="flex-1">
              <div className="flex items-center justify-between gap-4">
                <h2 className="font-semibold text-[#252B25]">Brand profile completion</h2>
                <span className="text-sm font-semibold text-[#344B35]">
                  {completion}%
                </span>
              </div>
              <p className="mt-1 text-sm text-[#747A70]">
                Add the details creators need to understand your brand.
              </p>
              <div
                className="mt-3 h-2 overflow-hidden rounded-full bg-[#E9EBDD]"
                role="progressbar"
                aria-label="Brand profile completion"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={completion}
              >
                <div
                  className="h-full rounded-full bg-[#52664C]"
                  style={{ width: `${completion}%` }}
                />
              </div>
            </div>
            <Link
              href="/brand/profile"
              className="inline-flex min-h-10 items-center justify-center rounded-md bg-[#344B35] px-4 text-sm font-medium text-white hover:bg-[#293D2A]"
            >
              Complete brand profile
            </Link>
          </CardContent>
        </Card>
      ) : null}

      <div className="grid gap-6 xl:grid-cols-2">
        <section aria-labelledby="active-campaigns-heading">
          <Card className="h-full border-[#E4E7DE] shadow-none">
            <CardHeader>
              <CardTitle className="flex items-center justify-between gap-3">
                <span id="active-campaigns-heading">Active campaigns</span>
                <Link
                  href="/brand/campaigns"
                  className="text-sm font-medium text-[#344B35] hover:underline"
                >
                  View all
                </Link>
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-4">
              {activeCampaigns.length ? (
                <ul className="divide-y divide-[#E4E7DE]">
                  {activeCampaigns.slice(0, 4).map((campaign) => (
                    <li
                      key={campaign.id}
                      className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                    >
                      <div className="min-w-0">
                        <Link
                          href={`/brand/campaigns/${campaign.id}`}
                          className="block truncate text-sm font-medium text-[#252B25] hover:text-[#344B35] hover:underline"
                        >
                          {campaign.title}
                        </Link>
                        <p className="mt-1 text-xs text-[#747A70]">
                          {formatINR(campaign.budget_paise)}
                        </p>
                      </div>
                      <Badge tone="success">Open</Badge>
                    </li>
                  ))}
                </ul>
              ) : (
                <EmptyState
                  title="You haven't created a campaign yet"
                  description="Create a campaign to start receiving creator applications."
                  action={
                    <Link
                      href="/brand/campaigns/new"
                      className="inline-flex min-h-10 items-center rounded-md bg-[#344B35] px-4 text-sm font-medium text-white"
                    >
                      Create your first campaign
                    </Link>
                  }
                />
              )}
            </CardContent>
          </Card>
        </section>

        <section aria-labelledby="active-collaborations-heading">
          <Card className="h-full border-[#E4E7DE] shadow-none">
            <CardHeader>
              <CardTitle className="flex items-center justify-between gap-3">
                <span id="active-collaborations-heading">Active collaborations</span>
                <Link
                  href="/brand/collaborations"
                  className="text-sm font-medium text-[#344B35] hover:underline"
                >
                  View all
                </Link>
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-4">
              {activeCollaborations.length ? (
                <ul className="divide-y divide-[#E4E7DE]">
                  {activeCollaborations.slice(0, 4).map((collaboration) => (
                    <li
                      key={collaboration.id}
                      className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                    >
                      <div>
                        <p className="text-sm font-medium text-[#252B25]">
                          Collaboration {collaboration.id.slice(0, 8)}
                        </p>
                        {pendingDeliverables.some(
                          (item) => item.id === collaboration.id,
                        ) ? (
                          <p className="mt-1 text-xs text-[#747A70]">
                            Work or review in progress
                          </p>
                        ) : null}
                      </div>
                      <Badge tone="neutral">{collaboration.status}</Badge>
                    </li>
                  ))}
                </ul>
              ) : (
                <EmptyState
                  title="Your collaborations will appear here"
                  description="Discover creators and accept applications to begin collaborating."
                  action={
                    <Link
                      href="/brand/creators"
                      className="inline-flex min-h-10 items-center gap-2 rounded-md border border-[#E4E7DE] px-4 text-sm font-medium text-[#344B35]"
                    >
                      Discover Creators <ArrowRight aria-hidden="true" size={15} />
                    </Link>
                  }
                />
              )}
            </CardContent>
          </Card>
        </section>
      </div>

      {profile ? (
        <Card className="border-[#E4E7DE] shadow-none">
          <CardContent className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-[#66785F]">
                Your brand profile
              </p>
              <h2 className="mt-1 text-lg font-semibold text-[#252B25]">
                {profile.company_name ?? "Your brand"}
              </h2>
              {profile.description ? (
                <p className="mt-2 max-w-2xl text-sm leading-6 text-[#52664C]">
                  {profile.description}
                </p>
              ) : null}
              <p className="mt-1 text-sm text-[#747A70]">
                {[profile.industry, profile.city, profile.state]
                  .filter(Boolean)
                  .join(" · ") || "Add more details so creators can evaluate your brand."}
              </p>
              {profile.social_handles.length ? (
                <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-[#52664C]">
                  {profile.social_handles.map((social, index) => (
                    <span key={`${social.platform}-${index}`}>
                      <span className="font-medium">{social.platform}: </span>
                      <span>{social.handle}</span>
                    </span>
                  ))}
                </div>
              ) : null}
            </div>
            <div className="flex flex-col items-start gap-2 sm:items-end">
              {profile.is_onboarded ? (
                <Link
                  href={`/brands/${profile.id}`}
                  className="inline-flex min-h-10 items-center text-sm font-semibold text-[#344B35] hover:underline"
                >
                  View public profile
                </Link>
              ) : null}
              <Link
                href="/brand/profile"
                className="inline-flex min-h-10 items-center justify-center rounded-md border border-[#E4E7DE] px-4 text-sm font-semibold text-[#344B35] hover:bg-[#F7F7F0]"
              >
                Edit Brand Profile
              </Link>
            </div>
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
}
