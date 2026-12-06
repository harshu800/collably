import Link from "next/link";
import { ArrowUpRight, MapPin, UsersRound } from "lucide-react";
import type { CreatorPublic } from "@/lib/api/types";
import { publicFileUrl } from "@/lib/api/client";
import { formatINR } from "@/lib/money";
import { formatDisplayText } from "@/lib/format-text";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { FoundingBadge } from "@/components/ui/FoundingBadge";

function creatorInitials(name?: string | null) {
  return name?.trim().split(/\s+/).slice(0, 2).map((part) => part[0]?.toUpperCase()).join("") || "C";
}

export function CreatorCard({ creator }: { creator: CreatorPublic }) {
  const name = formatDisplayText(creator.display_name) || "Creator";
  const followers = creator.social_handles
    .map((social) => social.follower_count)
    .filter((count): count is number => typeof count === "number");
  const followerCount = followers.length ? Math.max(...followers) : null;

  return (
    <Card className="overflow-hidden border-line bg-white shadow-soft transition duration-180 hover:-translate-y-0.5 hover:shadow-lift">
      <div className="h-20 bg-[linear-gradient(120deg,#F5D9D5_0%,#F8EEE8_50%,#E8EFE8_100%)]" />
      <CardContent className="-mt-9 flex h-[calc(100%-5rem)] flex-col items-start p-5 pt-0">
        <Avatar
          initials={creatorInitials(name)}
          imageUrl={creator.avatar_file_id ? publicFileUrl(creator.avatar_file_id) : null}
          alt={`${name} profile photo`}
          className="h-[68px] w-[68px] border-4 border-white text-base"
        />
        <div className="mt-3 w-full">
          <h3 className="truncate font-display text-xl font-semibold text-ink">
            {name}
          </h3>
          {creator.is_founding_creator && creator.founding_number ? (
            <FoundingBadge number={creator.founding_number} size="sm" />
          ) : null}
          <p className="mt-1 inline-flex items-center gap-1 text-xs text-muted">
            <MapPin size={13} aria-hidden="true" />
            {[creator.city, creator.state].filter(Boolean).map(formatDisplayText).join(", ") || "Location not listed"}
          </p>
        </div>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {creator.does_ugc ? <Badge>UGC</Badge> : null}
          {creator.does_influencer ? <Badge>Influencer</Badge> : null}
          {creator.niches.slice(0, 3).map((niche) => <Badge key={niche}>{formatDisplayText(niche)}</Badge>)}
        </div>
        {creator.bio ? (
          <p className="mt-3 line-clamp-2 text-sm leading-5 text-ink-soft">{creator.bio}</p>
        ) : null}
        {creator.languages.length ? (
          <div className="flex flex-wrap gap-1.5">
            {creator.languages.slice(0, 3).map((language) => (
              <Badge key={language} tone="neutral">
                {formatDisplayText(language)}
              </Badge>
            ))}
          </div>
        ) : null}
        <div className="mt-auto flex w-full flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
          {followerCount != null ? (
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted">
              <UsersRound size={14} aria-hidden="true" />
              {followerCount.toLocaleString("en-IN")}
            </span>
          ) : <span />}
          {creator.starting_rate_paise != null ? (
            <span className="text-sm font-semibold text-ink">
              From {formatINR(creator.starting_rate_paise)}
            </span>
          ) : null}
          <Link
            href={`/creators/${creator.id}`}
            className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-line text-sm font-semibold text-ink hover:border-rose hover:bg-rose-wash"
          >
            View profile <ArrowUpRight size={15} aria-hidden="true" />
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
