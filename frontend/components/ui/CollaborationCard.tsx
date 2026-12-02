"use client";

import Link from "next/link";
import { ArrowUpRight, Check } from "lucide-react";
import { useCampaign } from "@/lib/api/queries";
import type { Collaboration } from "@/lib/api/types";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { formatINR } from "@/lib/money";
import { formatDisplayText } from "@/lib/format-text";

const stages = ["Brief", "Content", "Review", "Delivered", "Paid"];

function stageIndex(collaboration: Collaboration) {
  if (collaboration.payout_status === "paid" || collaboration.status === "completed") return 4;
  if (collaboration.status === "approved") return 3;
  if (collaboration.status === "in_review") return 2;
  if (["funded", "in_progress"].includes(collaboration.status)) return 1;
  return 0;
}

export function CollaborationCard({
  collaboration,
  role,
}: {
  collaboration: Collaboration;
  role: "creator" | "brand";
}) {
  const campaign = useCampaign(collaboration.campaign_id);
  const activeStage = stageIndex(collaboration);
  const isClosed = ["completed", "cancelled"].includes(collaboration.status);

  return (
    <Card className="border-line shadow-soft">
      <CardContent className="p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs font-medium text-muted">
              Started {new Date(collaboration.created_at).toLocaleDateString("en-IN")}
            </p>
            <h2 className="mt-1 truncate font-display text-xl font-semibold text-ink">
              {campaign.data?.title ?? (campaign.isError ? "Collaboration" : "Loading collaboration…")}
            </h2>
          </div>
          <Badge
            tone={
              collaboration.status === "completed"
                ? "success"
                : collaboration.status === "disputed" || collaboration.status === "cancelled"
                  ? "danger"
                  : "neutral"
            }
          >
            {formatDisplayText(collaboration.status.replaceAll("_", " "))}
          </Badge>
        </div>

        <ol
          aria-label="Collaboration progress"
          className="mt-5 grid grid-cols-5 gap-1"
        >
          {stages.map((stage, index) => {
            const complete = index <= activeStage;
            return (
              <li
                key={stage}
                className={`flex min-w-0 flex-col items-center gap-1 border-t-2 pt-2 text-center text-[10px] sm:flex-row sm:justify-center sm:text-xs ${
                  complete ? "border-sage font-semibold text-ink" : "border-line text-muted"
                }`}
              >
                {complete ? <Check size={13} aria-hidden="true" /> : null}
                <span>{stage}</span>
              </li>
            );
          })}
        </ol>

        <div className="mt-5 flex flex-wrap gap-2">
          <Badge tone={collaboration.funding_status === "funding_confirmed" ? "success" : "neutral"}>
            Funding · {formatDisplayText(collaboration.funding_status.replaceAll("_", " "))}
          </Badge>
          <Badge tone={collaboration.payout_status === "paid" ? "success" : "neutral"}>
            Payout · {formatDisplayText(collaboration.payout_status)}
          </Badge>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
          <p className="font-semibold text-ink">{formatINR(collaboration.price_paise)}</p>
          <Link
            href={`/${role}/collaborations/${collaboration.id}`}
            className="inline-flex min-h-11 items-center gap-1 rounded-xl px-3 text-sm font-semibold text-rose-deep hover:bg-rose-wash"
          >
            {isClosed ? "View details" : "Open collaboration"}
            <ArrowUpRight size={15} aria-hidden="true" />
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
