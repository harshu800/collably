"use client";

import {
  ArrowUpRight,
  Globe2,
  Instagram,
  MapPin,
  Play,
  Youtube,
} from "lucide-react";
import { useCreator } from "@/lib/api/queries";
import { LoadingState } from "@/components/states/LoadingState";
import { ErrorState } from "@/components/states/ErrorState";
import { EmptyState } from "@/components/states/EmptyState";
import { Badge } from "@/components/ui/badge";
import { Avatar } from "@/components/ui/avatar";
import { Card, CardContent } from "@/components/ui/card";
import { FoundingBadge } from "@/components/ui/FoundingBadge";
import { formatINR } from "@/lib/money";
import { publicFileUrl } from "@/lib/api/client";
import { formatDisplayText } from "@/lib/format-text";

function socialUrl(platform: string, value: string): string | null {
  if (/^https?:\/\//i.test(value)) return value;
  const username = value.replace(/^@+/, "");
  if (platform.toLowerCase() === "instagram") {
    return `https://www.instagram.com/${encodeURIComponent(username)}`;
  }
  if (platform.toLowerCase() === "youtube") {
    return `https://www.youtube.com/${encodeURIComponent(username)}`;
  }
  return null;
}

function initials(name: string) {
  return (
    name
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0] ?? "")
      .join("") || "C"
  );
}

export default function CreatorDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const query = useCreator(params.id);
  if (query.isLoading) {
    return (
      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
        <LoadingState label="Loading creator" />
      </main>
    );
  }
  if (query.isError) {
    return (
      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
        <ErrorState
          description="This creator could not be loaded."
          onRetry={() => query.refetch()}
        />
      </main>
    );
  }
  const creator = query.data;
  if (!creator) {
    return (
      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
        <EmptyState title="Not found" description="This creator does not exist." />
      </main>
    );
  }

  const name = formatDisplayText(creator.display_name) || "Creator";
  const location = [creator.city, creator.state]
    .map(formatDisplayText)
    .filter(Boolean)
    .join(", ");
  const followerCount = creator.social_handles
    .map((social) => social.follower_count)
    .filter((count): count is number => typeof count === "number");

  return (
    <main className="mx-auto flex max-w-5xl flex-col gap-6 px-4 py-6 pb-10 sm:px-6 sm:py-10">
      <section className="overflow-hidden rounded-[28px] border border-line bg-white shadow-soft">
        <div className="relative h-40 overflow-hidden bg-[linear-gradient(115deg,#E8A7A0_0%,#F5D9D3_44%,#E9EEE6_100%)] sm:h-56">
          <div className="absolute -right-10 -top-20 h-64 w-64 rounded-full bg-white/35" />
          <div className="absolute -bottom-28 left-1/3 h-56 w-56 rounded-full bg-[#FCE9E2]/50" />
        </div>
        <div className="relative flex flex-col gap-5 px-5 pb-6 sm:flex-row sm:items-end sm:justify-between sm:px-8">
          <div className="-mt-12 flex min-w-0 items-end gap-4 sm:-mt-14">
            <Avatar
              initials={initials(name)}
              imageUrl={
                creator.avatar_file_id
                  ? publicFileUrl(creator.avatar_file_id)
                  : null
              }
              alt={`${name} profile photo`}
              className="h-24 w-24 border-4 border-white text-xl shadow-card sm:h-28 sm:w-28"
            />
            <div className="min-w-0 pb-1">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-rose-deep">
                Creator media kit
              </p>
              <h1 className="mt-1 truncate font-display text-3xl font-semibold text-ink sm:text-4xl">
                {name}
              </h1>
              {creator.is_founding_creator && creator.founding_number ? (
                <div className="mt-2">
                  <FoundingBadge number={creator.founding_number} size="md" />
                </div>
              ) : null}
              <p className="mt-1 inline-flex items-center gap-1.5 text-sm text-muted">
                <MapPin size={15} aria-hidden="true" />
                {location || "Location not listed"}
              </p>
            </div>
          </div>
          {creator.starting_rate_paise != null ? (
            <div className="rounded-2xl bg-cream px-4 py-3 sm:min-w-44">
              <p className="text-xs text-muted">Starting at</p>
              <p className="mt-0.5 font-display text-xl font-semibold text-ink">
                {formatINR(creator.starting_rate_paise)}
              </p>
            </div>
          ) : null}
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.35fr)_minmax(260px,0.65fr)]">
        <div className="flex flex-col gap-6">
          {creator.bio ? (
            <Card>
              <CardContent className="p-5 sm:p-6">
                <h2 className="font-display text-xl font-semibold text-ink">
                  A little about me
                </h2>
                <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-ink-soft">
                  {creator.bio}
                </p>
              </CardContent>
            </Card>
          ) : null}

          {creator.portfolio_links.length ? (
            <section aria-labelledby="portfolio-heading">
              <div className="mb-3 flex items-end justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-rose-deep">
                    Selected work
                  </p>
                  <h2
                    id="portfolio-heading"
                    className="mt-1 font-display text-2xl font-semibold text-ink"
                  >
                    Portfolio
                  </h2>
                </div>
                <span className="text-xs text-muted">
                  {creator.portfolio_links.length} sample
                  {creator.portfolio_links.length === 1 ? "" : "s"}
                </span>
              </div>
              <ul className="grid gap-3 sm:grid-cols-2">
                {creator.portfolio_links.map((item, index) => (
                  <li key={`${item.url}-${index}`}>
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="group flex min-h-32 flex-col justify-between overflow-hidden rounded-2xl border border-line bg-white p-4 shadow-soft transition duration-180 hover:-translate-y-0.5 hover:shadow-lift"
                    >
                      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-wash text-rose-deep">
                        <Play size={17} aria-hidden="true" />
                      </span>
                      <span className="mt-4 flex items-center justify-between gap-2">
                        <span className="line-clamp-2 text-sm font-semibold text-ink">
                          {item.label}
                        </span>
                        <ArrowUpRight
                          size={16}
                          className="shrink-0 text-muted transition group-hover:text-rose-deep"
                          aria-hidden="true"
                        />
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {!creator.bio && !creator.portfolio_links.length ? (
            <Card>
              <CardContent className="p-6 text-sm leading-6 text-muted">
                This creator has not added an introduction or portfolio samples yet.
              </CardContent>
            </Card>
          ) : null}
        </div>

        <aside className="flex flex-col gap-4">
          {creator.niches.length || creator.content_types.length ? (
            <Card>
              <CardContent className="p-5">
                <h2 className="font-display text-lg font-semibold text-ink">
                  Content & specialties
                </h2>
                <div className="mt-3 flex flex-wrap gap-2">
                  {creator.does_ugc ? <Badge>UGC creator</Badge> : null}
                  {creator.does_influencer ? <Badge>Influencer</Badge> : null}
                  {creator.niches.map((niche) => (
                    <Badge key={niche}>{formatDisplayText(niche)}</Badge>
                  ))}
                  {creator.content_types.map((type) => (
                    <Badge key={type} tone="neutral">
                      {formatDisplayText(type)}
                    </Badge>
                  ))}
                </div>
                {creator.languages.length ? (
                  <div className="mt-4 border-t border-line pt-4">
                    <p className="text-xs font-semibold uppercase tracking-wide text-muted">
                      Languages
                    </p>
                    <p className="mt-1.5 text-sm text-ink-soft">
                      {creator.languages.map(formatDisplayText).join(", ")}
                    </p>
                  </div>
                ) : null}
              </CardContent>
            </Card>
          ) : null}

          {creator.social_handles.length ? (
            <Card>
              <CardContent className="p-5">
                <h2 className="font-display text-lg font-semibold text-ink">
                  Social profiles
                </h2>
                <ul className="mt-3 flex flex-col gap-2.5">
                  {creator.social_handles.map((social) => {
                    const href = socialUrl(social.platform, social.handle);
                    const Icon =
                      social.platform.toLowerCase() === "instagram"
                        ? Instagram
                        : social.platform.toLowerCase() === "youtube"
                          ? Youtube
                          : Globe2;
                    return (
                      <li
                        key={`${social.platform}-${social.handle}`}
                        className="flex items-center justify-between gap-3 rounded-xl bg-cream px-3 py-2.5"
                      >
                        <span className="flex min-w-0 items-center gap-2.5">
                          <Icon size={17} className="shrink-0 text-rose-deep" aria-hidden="true" />
                          <span className="min-w-0">
                            {href ? (
                              <a
                                href={href}
                                target="_blank"
                                rel="noreferrer noopener"
                                className="block truncate text-sm font-semibold text-ink hover:text-rose-deep"
                              >
                                {social.handle}
                              </a>
                            ) : (
                              <span className="block truncate text-sm font-semibold text-ink">
                                {social.handle}
                              </span>
                            )}
                            {typeof social.follower_count === "number" ? (
                              <span className="text-xs text-muted">
                                {social.follower_count.toLocaleString("en-IN")} followers
                              </span>
                            ) : null}
                          </span>
                        </span>
                        {social.unverified ? (
                          <Badge tone="warning" className="shrink-0">
                            Unverified
                          </Badge>
                        ) : null}
                      </li>
                    );
                  })}
                </ul>
                {followerCount.length > 1 ? (
                  <p className="mt-3 text-xs leading-5 text-muted">
                    Audience counts are provided by the creator and are not verified.
                  </p>
                ) : null}
              </CardContent>
            </Card>
          ) : null}
        </aside>
      </div>
    </main>
  );
}
