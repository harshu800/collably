"use client";

import Link from "next/link";
import {
  ArrowRight,
  BriefcaseBusiness,
  FileCheck2,
  Handshake,
  MapPin,
  Megaphone,
} from "lucide-react";
import {
  useCampaigns,
  useCollaborations,
  useMyApplications,
  useMyProfile,
  usePublicBrand,
} from "@/lib/api/queries";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LoadingState } from "@/components/states/LoadingState";
import { ErrorState } from "@/components/states/ErrorState";
import { EmptyState } from "@/components/states/EmptyState";
import { Badge } from "@/components/ui/badge";
import { formatINR } from "@/lib/money";

function statusTone(status: string): "success" | "info" | "neutral" {
  if (["accepted", "completed", "approved"].includes(status)) return "success";
  if (["submitted", "shortlisted", "invited", "in_progress"].includes(status)) {
    return "info";
  }
  return "neutral";
}

function CampaignBrand({ brandId }: { brandId: string }) {
  const brand = usePublicBrand(brandId);
  return brand.data?.company_name ? (
    <p className="text-sm font-medium text-[#52664C]">
      {brand.data.company_name}
    </p>
  ) : null;
}

export default function CreatorOverviewPage() {
  const profileQuery = useMyProfile();
  const collabs = useCollaborations();
  const apps = useMyApplications();
  const campaigns = useCampaigns({ page: 1, page_size: 4 });

  if (
    profileQuery.isLoading ||
    collabs.isLoading ||
    apps.isLoading ||
    campaigns.isLoading
  ) {
    return <LoadingState />;
  }
  if (
    profileQuery.isError ||
    collabs.isError ||
    apps.isError ||
    campaigns.isError
  ) {
    return (
      <ErrorState
        description="Could not load your dashboard."
        onRetry={() => {
          void profileQuery.refetch();
          void collabs.refetch();
          void apps.refetch();
          void campaigns.refetch();
        }}
      />
    );
  }

  const profile = profileQuery.data?.creator;
  if (!profile || !profile.is_onboarded) {
    return <LoadingState label="Taking you to profile setup" />;
  }

  const socialHandles = profile.social_handles ?? [];
  const portfolio = profile.portfolio_links ?? [];
  const completionChecks = [
    Boolean(profile.display_name),
    Boolean(profile.avatar_file_id),
    Boolean(profile.bio),
    Boolean(profile.city),
    Boolean(profile.niches?.length),
    Boolean(profile.content_types?.length),
    Boolean(socialHandles.length),
    Boolean(portfolio.length),
  ];
  const completion = Math.round(
    (completionChecks.filter(Boolean).length / completionChecks.length) * 100,
  );
  const activeCampaigns = (campaigns.data?.items ?? [])
    .filter((campaign) => campaign.status === "open")
    .slice(0, 3);
  const applications = (apps.data ?? []).slice(0, 4);
  const activeCollaborations = (collabs.data ?? []).filter(
    (collaboration) => !["completed", "cancelled"].includes(collaboration.status),
  );
  const firstName = profile.display_name?.trim().split(/\s+/)[0] || "creator";

  return (
    <div className="flex flex-col gap-7">
      <header className="flex flex-col gap-5 rounded-xl border border-[#E4E7DE] bg-white px-5 py-6 sm:flex-row sm:items-end sm:justify-between sm:px-7">
        <div>
          <p className="text-sm font-semibold text-[#52664C]">Your creator workspace</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-[#252B25]">
            Welcome back, {firstName}!
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-6 text-[#747A70]">
            Discover brands, explore opportunities and grow your creator journey
            with Collably.
          </p>
        </div>
        <Link
          href="/creator/campaigns"
          className="inline-flex min-h-11 items-center justify-center gap-2 self-start rounded-md bg-[#344B35] px-5 text-sm font-semibold text-white hover:bg-[#293D2A] sm:self-auto"
        >
          Explore campaigns <ArrowRight aria-hidden="true" size={16} />
        </Link>
      </header>

      {completion < 100 ? (
        <Card className="border-[#E4E7DE] shadow-none">
          <CardContent className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
            <div className="flex-1">
              <div className="flex items-center justify-between gap-4">
                <h2 className="font-semibold text-[#252B25]">Profile completion</h2>
                <span className="text-sm font-semibold text-[#344B35]">
                  {completion}%
                </span>
              </div>
              <p className="mt-1 text-sm text-[#747A70]">
                Add a photo, content details and examples of your work to help
                brands get to know you.
              </p>
              <div
                className="mt-3 h-2 overflow-hidden rounded-full bg-[#E9EBDD]"
                role="progressbar"
                aria-label="Profile completion"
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
              href="/creator/profile"
              className="inline-flex min-h-10 items-center justify-center rounded-md bg-[#344B35] px-4 text-sm font-medium text-white hover:bg-[#293D2A] sm:shrink-0"
            >
              Complete your profile
            </Link>
          </CardContent>
        </Card>
      ) : null}

      <section aria-labelledby="campaigns-heading">
        <div className="mb-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Megaphone aria-hidden="true" size={18} className="text-[#66785F]" />
            <h2 id="campaigns-heading" className="text-lg font-semibold text-[#252B25]">
              Discover campaigns
            </h2>
          </div>
          <Link
            href="/creator/campaigns"
            className="text-sm font-medium text-[#344B35] hover:underline"
          >
            View all
          </Link>
        </div>
        {activeCampaigns.length ? (
          <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {activeCampaigns.map((campaign) => (
              <li key={campaign.id}>
                <Card className="h-full border-[#E4E7DE] shadow-none">
                  <CardContent className="flex h-full flex-col gap-3 p-5">
                    <CampaignBrand brandId={campaign.brand_id} />
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="font-semibold text-[#252B25]">{campaign.title}</h3>
                      <Badge tone="success">Open</Badge>
                    </div>
                    <p className="text-sm text-[#747A70]">
                      {campaign.type} campaign
                    </p>
                    {campaign.niches.length ? (
                      <div className="flex flex-wrap gap-1.5">
                        {campaign.niches.slice(0, 3).map((niche) => (
                          <Badge key={niche}>{niche}</Badge>
                        ))}
                      </div>
                    ) : null}
                    <p className="mt-auto text-sm font-medium text-[#52664C]">
                      {formatINR(campaign.budget_paise)}
                      {campaign.submission_deadline
                        ? ` · Apply by ${new Date(
                            campaign.submission_deadline,
                          ).toLocaleDateString()}`
                        : ""}
                    </p>
                    <Link
                      href={`/campaigns/${campaign.id}`}
                      className="inline-flex min-h-10 items-center gap-2 text-sm font-semibold text-[#344B35] hover:underline"
                    >
                      View campaign <ArrowRight aria-hidden="true" size={15} />
                    </Link>
                  </CardContent>
                </Card>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState
            title="No open campaigns right now"
            description="Explore the campaign board and check back as new opportunities are posted."
            action={
              <Link
                href="/creator/campaigns"
                className="inline-flex min-h-10 items-center rounded-md bg-[#344B35] px-4 text-sm font-medium text-white hover:bg-[#293D2A]"
              >
                Explore campaigns
              </Link>
            }
          />
        )}
      </section>

      <div className="grid gap-6 xl:grid-cols-2">
        <section aria-labelledby="applications-heading">
          <Card className="h-full border-[#E4E7DE] shadow-none">
            <CardHeader>
              <CardTitle className="flex items-center justify-between gap-3">
                <span className="flex items-center gap-2">
                  <FileCheck2 aria-hidden="true" size={18} className="text-[#66785F]" />
                  My applications
                </span>
                <Link
                  href="/creator/applications"
                  className="text-sm font-medium text-[#344B35] hover:underline"
                >
                  View all
                </Link>
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-4">
              {applications.length ? (
                <ul className="divide-y divide-[#E4E7DE]">
                  {applications.map((application) => (
                    <li
                      key={application.id}
                      className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                    >
                      <span className="truncate text-sm text-[#52664C]">
                        Campaign {application.campaign_id.slice(0, 8)}
                      </span>
                      <Badge tone={statusTone(application.status)}>
                        {application.status}
                      </Badge>
                    </li>
                  ))}
                </ul>
              ) : (
                <EmptyState
                  title="No applications yet"
                  description="Find a campaign that fits your work and send your first application."
                  action={
                    <Link
                      href="/creator/campaigns"
                      className="inline-flex min-h-10 items-center rounded-md border border-[#E4E7DE] px-4 text-sm font-medium text-[#344B35] hover:bg-[#F7F7F0]"
                    >
                      Find campaigns
                    </Link>
                  }
                />
              )}
            </CardContent>
          </Card>
        </section>

        <section aria-labelledby="collaborations-heading">
          <Card className="h-full border-[#E4E7DE] shadow-none">
            <CardHeader>
              <CardTitle className="flex items-center justify-between gap-3">
                <span className="flex items-center gap-2">
                  <Handshake aria-hidden="true" size={18} className="text-[#66785F]" />
                  Active collaborations
                </span>
                <Link
                  href="/creator/collaborations"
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
                      <span className="truncate text-sm text-[#52664C]">
                        Collaboration {collaboration.id.slice(0, 8)}
                      </span>
                      <Badge tone={statusTone(collaboration.status)}>
                        {collaboration.status}
                      </Badge>
                    </li>
                  ))}
                </ul>
              ) : (
                <EmptyState
                  title="No collaborations yet"
                  description="Accepted applications become collaborations and appear here."
                  action={
                    <Link
                      href="/creator/campaigns"
                      className="inline-flex min-h-10 items-center rounded-md border border-[#E4E7DE] px-4 text-sm font-medium text-[#344B35] hover:bg-[#F7F7F0]"
                    >
                      Discover campaigns
                    </Link>
                  }
                />
              )}
            </CardContent>
          </Card>
        </section>
      </div>

      <section aria-labelledby="profile-heading">
        <Card className="border-[#E4E7DE] shadow-none">
          <CardHeader>
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-[#66785F]">
                  Make a great first impression
                </p>
                <CardTitle id="profile-heading" className="mt-1 text-lg text-[#252B25]">
                  Your creator profile
                </CardTitle>
              </div>
              <Link
                href="/creator/profile"
                className="inline-flex min-h-10 items-center gap-2 text-sm font-semibold text-[#344B35] hover:underline"
              >
                Edit profile <ArrowRight aria-hidden="true" size={15} />
              </Link>
            </div>
          </CardHeader>
          <CardContent className="flex flex-col gap-4 pt-4">
            <div>
              <h3 className="text-xl font-semibold text-[#252B25]">
                {profile.display_name ?? "Creator profile"}
              </h3>
              <p className="mt-1 inline-flex items-center gap-1.5 text-sm text-[#747A70]">
                <MapPin aria-hidden="true" size={15} />
                {[profile.city, profile.state].filter(Boolean).join(", ") ||
                  "Location not added"}
              </p>
            </div>
            {profile.bio ? (
              <p className="whitespace-pre-wrap text-sm leading-6 text-[#52664C]">
                {profile.bio}
              </p>
            ) : null}
            <div className="flex flex-wrap gap-2">
              {profile.does_ugc ? <Badge>UGC</Badge> : null}
              {profile.does_influencer ? <Badge>Influencer</Badge> : null}
              {profile.niches.map((niche) => (
                <Badge key={niche}>{niche}</Badge>
              ))}
            </div>
            {profile.content_types?.length ||
            profile.languages?.length ||
            profile.starting_rate_paise != null ? (
              <dl className="grid gap-3 rounded-lg bg-[#F7F7F0] p-4 text-sm sm:grid-cols-2">
                {profile.languages?.length ? (
                  <div>
                    <dt className="font-medium text-[#252B25]">Languages</dt>
                    <dd className="text-[#747A70]">{profile.languages.join(", ")}</dd>
                  </div>
                ) : null}
                {profile.content_types?.length ? (
                  <div>
                    <dt className="font-medium text-[#252B25]">Content types</dt>
                    <dd className="text-[#747A70]">
                      {profile.content_types.join(", ")}
                    </dd>
                  </div>
                ) : null}
                {profile.starting_rate_paise != null ? (
                  <div>
                    <dt className="font-medium text-[#252B25]">Starting rate</dt>
                    <dd className="text-[#747A70]">
                      {formatINR(profile.starting_rate_paise)}
                    </dd>
                  </div>
                ) : null}
              </dl>
            ) : null}
            {portfolio.length ? (
              <ul className="flex flex-wrap gap-x-4 gap-y-2 text-sm">
                {portfolio.map((item) => (
                  <li key={item.url}>
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="inline-flex items-center gap-1 font-medium text-[#344B35] underline underline-offset-4"
                    >
                      <BriefcaseBusiness aria-hidden="true" size={14} />
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            ) : null}
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              {socialHandles.map((social) => (
                <span key={`${social.platform}-${social.handle}`} className="text-sm text-[#52664C]">
                  {social.platform}: {social.handle}
                  {social.follower_count != null
                    ? ` · ${social.follower_count.toLocaleString()} followers`
                    : ""}
                </span>
              ))}
              <Link
                href={`/creators/${profile.id}`}
                className="inline-flex min-h-10 items-center gap-1 text-sm font-semibold text-[#344B35] hover:underline"
              >
                View public profile
              </Link>
            </div>
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
