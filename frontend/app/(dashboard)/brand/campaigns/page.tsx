"use client";

import Link from "next/link";
import { useCampaigns } from "@/lib/api/queries";
import { LoadingState } from "@/components/states/LoadingState";
import { ErrorState } from "@/components/states/ErrorState";
import { EmptyState } from "@/components/states/EmptyState";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatINR } from "@/lib/money";

export default function BrandCampaignsPage() {
  const q = useCampaigns({ page: 1, page_size: 50 });
  if (q.isLoading) return <LoadingState />;
  if (q.isError) return <ErrorState onRetry={() => q.refetch()} />;

  const campaigns = q.data?.items ?? [];
  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-[#252B25]">My Campaigns</h1>
          <p className="mt-1 text-sm text-[#747A70]">
            Create campaigns and manage creator applications.
          </p>
        </div>
        <Link
          href="/brand/campaigns/new"
          className="inline-flex min-h-11 items-center justify-center rounded-md bg-[#344B35] px-5 text-sm font-semibold text-white hover:bg-[#293D2A]"
        >
          Create Campaign
        </Link>
      </header>

      {campaigns.length === 0 ? (
        <EmptyState
          title="You haven't created a campaign yet"
          description="Create your first campaign to describe the content, budget and deliverables you need."
          action={
            <Link
              href="/brand/campaigns/new"
              className="inline-flex min-h-10 items-center rounded-md bg-[#344B35] px-4 text-sm font-medium text-white"
            >
              Create your first campaign
            </Link>
          }
        />
      ) : (
        <ul className="grid gap-4 md:grid-cols-2">
          {campaigns.map((campaign) => (
            <li key={campaign.id}>
              <Card className="h-full border-[#E4E7DE] shadow-none">
                <CardContent className="flex h-full flex-col gap-3 p-5">
                  <div className="flex items-start justify-between gap-3">
                    <h2 className="font-semibold text-[#252B25]">
                      {campaign.title}
                    </h2>
                    <Badge
                      tone={
                        campaign.status === "open"
                          ? "success"
                          : campaign.status === "closed"
                            ? "neutral"
                            : "info"
                      }
                    >
                      {campaign.status}
                    </Badge>
                  </div>
                  <p className="text-sm capitalize text-[#747A70]">
                    {campaign.type} campaign
                  </p>
                  {campaign.niches.length ? (
                    <div className="flex flex-wrap gap-1.5">
                      {campaign.niches.slice(0, 4).map((niche) => (
                        <Badge key={niche}>{niche}</Badge>
                      ))}
                    </div>
                  ) : null}
                  {campaign.deliverable_spec.length ? (
                    <p className="text-sm text-[#52664C]">
                      {campaign.deliverable_spec.length} deliverable
                      {campaign.deliverable_spec.length === 1 ? "" : "s"}
                    </p>
                  ) : null}
                  <p className="mt-auto text-sm font-medium text-[#52664C]">
                    {formatINR(campaign.budget_paise)}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <Link
                      href={`/brand/campaigns/${campaign.id}`}
                      className="inline-flex min-h-10 items-center rounded-md border border-[#E4E7DE] px-4 text-sm font-semibold text-[#344B35] hover:bg-[#F7F7F0]"
                    >
                      Manage campaign
                    </Link>
                    {campaign.status === "draft" ? (
                      <Link
                        href={`/brand/campaigns/${campaign.id}`}
                        className="inline-flex min-h-10 items-center px-1 text-sm font-medium text-[#52664C] hover:underline"
                      >
                          Continue setup
                      </Link>
                    ) : null}
                  </div>
                </CardContent>
              </Card>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
