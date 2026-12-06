import Link from "next/link";
import { ArrowUpRight, CalendarDays, Clapperboard, Clock3 } from "lucide-react";
import type { Campaign } from "@/lib/api/types";
import { formatINR } from "@/lib/money";
import { formatDisplayText } from "@/lib/format-text";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";

function initials(value?: string | null) {
  return value?.trim().split(/\s+/).slice(0, 2).map((part) => part[0]?.toUpperCase()).join("") || "B";
}

export function CampaignCard({
  campaign,
  brandName,
  brandImage,
  isFoundingCreator = false,
}: {
  campaign: Campaign;
  brandName?: string | null;
  brandImage?: string | null;
  isFoundingCreator?: boolean;
}) {
  const earlyAccessHoursLeft = campaign.early_access_until
    ? Math.ceil(
        (new Date(campaign.early_access_until).getTime() - Date.now()) /
          (60 * 60 * 1000),
      )
    : 0;
  return (
    <Card className="group min-w-[min(84vw,340px)] overflow-hidden border-line bg-white shadow-soft transition duration-180 hover:-translate-y-0.5 hover:shadow-lift sm:min-w-[320px]">
      <div className="relative h-28 overflow-hidden bg-[linear-gradient(125deg,#F8E2DF_0%,#F7EEE6_52%,#E6EDE6_100%)]">
        <div className="absolute -right-4 -top-8 h-32 w-32 rounded-full bg-white/35" />
        <div className="absolute bottom-3 left-4 flex items-center gap-2.5">
          <span
            role={brandImage ? "img" : undefined}
            aria-label={brandImage ? `${brandName ?? "Brand"} logo` : undefined}
            className="grid h-11 w-11 place-items-center rounded-2xl border border-white/80 bg-white bg-cover bg-center text-sm font-semibold text-rose-deep shadow-soft"
            style={
              brandImage
                ? { backgroundImage: `url("${brandImage.replace(/["\\]/g, "")}")` }
                : undefined
            }
          >
            {brandImage ? null : initials(brandName)}
          </span>
          <span className="rounded-full bg-white/90 px-2.5 py-1 text-xs font-semibold text-ink-soft">
            {formatDisplayText(brandName) || "Beauty brand"}
          </span>
        </div>
        <Badge
          tone={campaign.status === "open" ? "success" : "neutral"}
          className="absolute right-3 top-3 bg-white/90"
        >
          {campaign.status}
        </Badge>
      </div>
      <CardContent className="flex flex-col gap-3 p-4 sm:p-5">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-rose-deep">
            {campaign.type === "hybrid" ? "UGC + influencer" : campaign.type}
          </p>
          <h3 className="mt-1 line-clamp-2 font-display text-xl font-semibold leading-snug text-ink">
            {campaign.title}
          </h3>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {campaign.niches.slice(0, 3).map((niche) => (
            <Badge key={niche}>{niche}</Badge>
          ))}
          {campaign.platforms.slice(0, 2).map((platform) => (
            <Badge key={platform} tone="neutral">{platform}</Badge>
          ))}
        </div>
        {isFoundingCreator && earlyAccessHoursLeft > 0 ? (
          <Badge tone="warning" className="w-fit">
            <Clock3 size={13} className="mr-1" aria-hidden="true" />
            Early access · {earlyAccessHoursLeft}h left
          </Badge>
        ) : null}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3">
          <p className="font-semibold text-ink">{formatINR(campaign.budget_paise)}</p>
          <span className="inline-flex items-center gap-1 text-xs text-muted">
            <Clapperboard size={14} aria-hidden="true" />
            {campaign.deliverable_spec.length} deliverable{campaign.deliverable_spec.length === 1 ? "" : "s"}
          </span>
        </div>
        {campaign.submission_deadline ? (
          <p className="inline-flex items-center gap-1.5 text-xs text-muted">
            <CalendarDays size={14} aria-hidden="true" />
            Apply by {new Date(campaign.submission_deadline).toLocaleDateString("en-IN")}
          </p>
        ) : null}
        <Link
          href={`/campaigns/${campaign.id}`}
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-rose-deep px-4 text-sm font-semibold text-white transition-colors hover:bg-[#a44754]"
        >
          View brief & apply <ArrowUpRight size={16} aria-hidden="true" />
        </Link>
      </CardContent>
    </Card>
  );
}
