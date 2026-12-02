"use client";

import Link from "next/link";
import { useCollaborations } from "@/lib/api/queries";
import { LoadingState } from "@/components/states/LoadingState";
import { ErrorState } from "@/components/states/ErrorState";
import { EmptyState } from "@/components/states/EmptyState";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatINR } from "@/lib/money";
import { formatDisplayText } from "@/lib/format-text";

export default function BrandPaymentsPage() {
  const query = useCollaborations();
  if (query.isLoading) return <LoadingState />;
  if (query.isError) return <ErrorState onRetry={() => query.refetch()} />;
  const collaborations = query.data ?? [];
  if (collaborations.length === 0) {
    return (
      <EmptyState
        title="Your payment activity will appear here"
        description="Campaign funding and creator payout statuses are tracked once a collaboration is underway."
        action={
          <Link
            href="/brand/campaigns"
            className="inline-flex min-h-11 items-center rounded-xl bg-rose-deep px-4 text-sm font-semibold text-white hover:bg-[#a44754]"
          >
            View campaigns
          </Link>
        }
      />
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <header>
        <p className="text-sm font-semibold text-rose-deep">Payment activity</p>
        <h1 className="mt-1 font-display text-3xl font-semibold text-ink">
          Payments
        </h1>
        <p className="mt-2 text-sm leading-6 text-muted">
          Track campaign funding and payout progress for your collaborations.
        </p>
      </header>
      <ul className="grid gap-4 md:grid-cols-2">
        {collaborations.map((collaboration) => (
          <li key={collaboration.id}>
            <Card className="h-full border-line shadow-soft">
              <CardContent className="flex h-full flex-col gap-4 p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs text-muted">Collaboration</p>
                    <p className="mt-1 font-mono text-sm font-semibold text-ink">
                      {collaboration.id.slice(0, 8)}
                    </p>
                  </div>
                  <Badge
                    tone={
                      collaboration.payout_status === "paid"
                        ? "success"
                        : collaboration.payout_status === "failed"
                          ? "danger"
                          : "neutral"
                    }
                  >
                    {formatDisplayText(collaboration.payout_status)}
                  </Badge>
                </div>
                <p className="font-display text-2xl font-semibold text-ink">
                  {formatINR(collaboration.price_paise)}
                </p>
                <div className="flex flex-wrap gap-2">
                  <Badge
                    tone={
                      collaboration.funding_status === "funding_confirmed"
                        ? "success"
                        : "neutral"
                    }
                  >
                    Funding · {formatDisplayText(collaboration.funding_status.replace(/_/g, " "))}
                  </Badge>
                  <Badge tone="neutral">
                    Project · {formatDisplayText(collaboration.status.replace(/_/g, " "))}
                  </Badge>
                </div>
                <Link
                  href={`/brand/collaborations/${collaboration.id}`}
                  className="mt-auto inline-flex min-h-11 items-center text-sm font-semibold text-rose-deep hover:underline"
                >
                  View collaboration
                </Link>
              </CardContent>
            </Card>
          </li>
        ))}
      </ul>
    </div>
  );
}
