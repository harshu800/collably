"use client";

import * as React from "react";
import { Search } from "lucide-react";
import { useCreators } from "@/lib/api/queries";
import { LoadingState } from "@/components/states/LoadingState";
import { ErrorState } from "@/components/states/ErrorState";
import { EmptyState } from "@/components/states/EmptyState";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { CreatorCard } from "@/components/ui/CreatorCard";

function followerCount(creator: {
  social_handles: { follower_count?: number }[];
}) {
  const counts = creator.social_handles
    .map((social) => social.follower_count)
    .filter((count): count is number => typeof count === "number");
  return counts.length ? Math.max(...counts) : null;
}

export default function BrandCreatorsPage() {
  const [search, setSearch] = React.useState("");
  const [niche, setNiche] = React.useState("");
  const [location, setLocation] = React.useState("");
  const [language, setLanguage] = React.useState("");
  const [creatorType, setCreatorType] = React.useState<
    "" | "ugc" | "influencer" | "hybrid"
  >("");
  const [minimumFollowers, setMinimumFollowers] = React.useState("");
  const [maximumRate, setMaximumRate] = React.useState("");
  const query = useCreators({
    page: 1,
    page_size: 30,
    ...(niche.trim() ? { niche: niche.trim() } : {}),
    ...(location.trim() ? { location: location.trim() } : {}),
    ...(language.trim() ? { language: language.trim() } : {}),
    ...(creatorType ? { campaign_type_capability: creatorType } : {}),
  });

  if (query.isLoading) return <LoadingState />;
  if (query.isError) return <ErrorState onRetry={() => query.refetch()} />;

  const searchTerm = search.trim().toLocaleLowerCase();
  const minFollowers = minimumFollowers.trim()
    ? Number(minimumFollowers)
    : undefined;
  const maxRatePaise = maximumRate.trim()
    ? Number(maximumRate) * 100
    : undefined;
  const creators = (query.data?.items ?? []).filter((creator) => {
    const followers = followerCount(creator);
    if (
      minFollowers != null &&
      Number.isFinite(minFollowers) &&
      (followers == null || followers < minFollowers)
    ) {
      return false;
    }
    if (
      maxRatePaise != null &&
      Number.isFinite(maxRatePaise) &&
      (creator.starting_rate_paise == null ||
        creator.starting_rate_paise > maxRatePaise)
    ) {
      return false;
    }
    if (!searchTerm) return true;
    const searchable = [
      creator.display_name ?? "",
      creator.city ?? "",
      creator.state ?? "",
      creator.niches.join(" "),
      creator.languages.join(" "),
      creator.content_types.join(" "),
      creator.social_handles.map((social) => social.handle).join(" "),
    ]
      .join(" ")
      .toLocaleLowerCase();
    return searchable.includes(searchTerm);
  });

  return (
    <div className="flex flex-col gap-6">
      <header>
        <p className="text-sm font-semibold text-rose-deep">Find your creative fit</p>
        <h1 className="mt-1 font-display text-3xl font-semibold text-ink">
          Discover creators
        </h1>
        <p className="mt-2 text-sm leading-6 text-muted">
          Explore creator profiles, portfolios and audience details to find a
          partner for your next campaign.
        </p>
      </header>

      <Card className="border-line shadow-soft">
        <CardContent className="grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-4">
          <label className="relative sm:col-span-2">
            <span className="sr-only">Search creators</span>
            <Search
              size={17}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted"
              aria-hidden="true"
            />
            <Input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search name, niche, content…"
              className="pl-10"
            />
          </label>
          <label>
            <span className="sr-only">Creator niche</span>
            <Input
              value={niche}
              onChange={(event) => setNiche(event.target.value)}
              placeholder="Niche or category"
            />
          </label>
          <label>
            <span className="sr-only">City or state</span>
            <Input
              value={location}
              onChange={(event) => setLocation(event.target.value)}
              placeholder="City or state"
            />
          </label>
          <label>
            <span className="sr-only">Language</span>
            <Input
              value={language}
              onChange={(event) => setLanguage(event.target.value)}
              placeholder="Language"
            />
          </label>
          <label>
            <span className="sr-only">Creator type</span>
            <Select
              value={creatorType}
              onChange={(event) =>
                setCreatorType(
                  event.target.value as "" | "ugc" | "influencer" | "hybrid",
                )
              }
            >
              <option value="">All creator types</option>
              <option value="ugc">UGC creator</option>
              <option value="influencer">Influencer</option>
              <option value="hybrid">UGC + influencer</option>
            </Select>
          </label>
          <label>
            <span className="sr-only">Minimum followers</span>
            <Input
              type="number"
              min="0"
              inputMode="numeric"
              value={minimumFollowers}
              onChange={(event) => setMinimumFollowers(event.target.value)}
              placeholder="Min. followers"
            />
          </label>
          <label>
            <span className="sr-only">Maximum starting rate in rupees</span>
            <Input
              type="number"
              min="0"
              step="1"
              inputMode="numeric"
              value={maximumRate}
              onChange={(event) => setMaximumRate(event.target.value)}
              placeholder="Max rate (₹)"
            />
          </label>
        </CardContent>
      </Card>

      {creators.length === 0 ? (
        <EmptyState
          title={query.data?.items.length ? "No creators match these filters" : "No creators to show yet"}
          description={
            query.data?.items.length
              ? "Try a broader niche, location or budget to discover more profiles."
              : "As creators publish their profiles, you’ll find their portfolios and details here."
          }
          action={
            query.data?.items.length ? (
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setNiche("");
                  setLocation("");
                  setLanguage("");
                  setCreatorType("");
                  setMinimumFollowers("");
                  setMaximumRate("");
                }}
                className="inline-flex min-h-11 items-center justify-center rounded-xl bg-rose-deep px-4 text-sm font-semibold text-white hover:bg-[#a44754]"
              >
                Clear filters
              </button>
            ) : undefined
          }
        />
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {creators.map((creator) => (
            <li key={creator.id}>
              <CreatorCard creator={creator} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
