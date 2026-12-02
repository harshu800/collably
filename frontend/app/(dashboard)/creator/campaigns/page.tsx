"use client";

import Link from "next/link";
import {
  useCampaigns,
  usePublicBrand,
  useSubmitApplication,
} from "@/lib/api/queries";
import { LoadingState } from "@/components/states/LoadingState";
import { ErrorState } from "@/components/states/ErrorState";
import { EmptyState } from "@/components/states/EmptyState";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatINR } from "@/lib/money";
import { useToast } from "@/components/ui/toast";

export default function CreatorCampaignsPage() {
  const q = useCampaigns({ page: 1, page_size: 30 });
  const { push } = useToast();
  const campaigns = (q.data?.items ?? []).filter((campaign) => campaign.status === "open");
  return (
    <div className="flex flex-col gap-6">
      <header>
        <h1 className="text-2xl font-semibold text-[#252B25]">Discover campaigns</h1>
        <p className="mt-1 text-sm text-[#747A70]">
          Find a collaboration that fits your content and interests.
        </p>
      </header>
      {q.isLoading ? (
        <LoadingState />
      ) : q.isError ? (
        <ErrorState onRetry={() => q.refetch()} />
      ) : campaigns.length === 0 ? (
        <EmptyState
          title="No campaigns open"
          description="There are no active opportunities right now. Check back soon."
        />
      ) : (
        <ul className="grid gap-4 md:grid-cols-2">
          {campaigns.map((c) => (
            <li key={c.id}>
              <CampaignRow
                campaignId={c.id}
                brandId={c.brand_id}
                title={c.title}
                budget={c.budget_paise}
                type={c.type}
                niches={c.niches}
                platforms={c.platforms}
                deadline={c.submission_deadline}
                deliverables={c.deliverable_spec}
                onApplyError={(message) =>
                  push({
                    title: "Application not sent",
                    description: message,
                    tone: "error",
                  })
                }
                onApplied={() =>
                  push({
                    title: "Application sent",
                    description: c.title,
                    tone: "success",
                  })
                }
              />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function CampaignRow({
  campaignId,
  brandId,
  title,
  budget,
  type,
  niches,
  platforms,
  deadline,
  deliverables,
  onApplyError,
  onApplied,
}: {
  campaignId: string;
  brandId: string;
  title: string;
  budget: number;
  type: string;
  niches: string[];
  platforms: string[];
  deadline: string | null;
  deliverables: Record<string, unknown>[];
  onApplyError: (message: string) => void;
  onApplied: () => void;
}) {
  const apply = useSubmitApplication(campaignId);
  const brand = usePublicBrand(brandId);
  return (
    <Card>
      <CardContent className="flex h-full flex-col gap-3">
        <div className="flex items-start justify-between gap-3">
          <Link
            href={`/campaigns/${campaignId}`}
            className="text-base font-semibold text-[#252B25] hover:text-[#344B35] hover:underline"
          >
            {title}
          </Link>
          <Badge tone="success">Open</Badge>
        </div>
        {brand.data?.company_name ? (
          <p className="text-sm font-medium text-[#52664C]">
            {brand.data.company_name}
          </p>
        ) : null}
        <p className="text-sm capitalize text-[#747A70]">{type} campaign</p>
        {niches.length || platforms.length ? (
          <div className="flex flex-wrap gap-1.5">
            {[...niches, ...platforms].slice(0, 5).map((item) => (
              <Badge key={item}>{item}</Badge>
            ))}
          </div>
        ) : null}
        {deliverables.length ? (
          <p className="text-sm text-[#52664C]">
            {deliverables.length} deliverable{deliverables.length === 1 ? "" : "s"}
          </p>
        ) : null}
        <p className="mt-auto text-sm font-medium text-[#52664C]">
          {formatINR(budget)}
          {deadline ? ` · Apply by ${new Date(deadline).toLocaleDateString()}` : ""}
        </p>
        <div className="flex flex-wrap gap-2 pt-1">
          <Link
            href={`/campaigns/${campaignId}`}
            className="inline-flex min-h-10 items-center rounded-md border border-[#E4E7DE] px-4 text-sm font-medium text-[#344B35] hover:bg-[#F7F7F0]"
          >
            View campaign
          </Link>
          <Button
            size="sm"
            disabled={apply.isPending}
            onClick={async () => {
              try {
                await apply.mutateAsync({ pitch: "I would like to apply." });
                onApplied();
              } catch (error) {
                const message =
                  error instanceof Error ? error.message : "Could not apply to this campaign.";
                onApplyError(message);
              }
            }}
          >
            {apply.isPending ? "Applying…" : "Apply"}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
