"use client";

import * as React from "react";
import Link from "next/link";
import { useCreators } from "@/lib/api/queries";
import { LoadingState } from "@/components/states/LoadingState";
import { ErrorState } from "@/components/states/ErrorState";
import { EmptyState } from "@/components/states/EmptyState";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";

function creatorFollowers(
  socialHandles: { platform: string; follower_count?: number | null }[],
) {
  const counts = socialHandles
    .map((handle) => handle.follower_count)
    .filter((count): count is number => typeof count === "number");
  return counts.length ? Math.max(...counts) : null;
}

export default function BrandCreatorsPage() {
  const [niche, setNiche] = React.useState("");
  const [location, setLocation] = React.useState("");
  const [creatorType, setCreatorType] = React.useState<
    "" | "ugc" | "influencer" | "hybrid"
  >("");
  const q = useCreators({
    page: 1,
    page_size: 30,
    ...(niche.trim() ? { niche: niche.trim() } : {}),
    ...(location.trim() ? { location: location.trim() } : {}),
    ...(creatorType ? { campaign_type_capability: creatorType } : {}),
  });

  if (q.isLoading) return <LoadingState />;
  if (q.isError) return <ErrorState onRetry={() => q.refetch()} />;

  const creators = q.data?.items ?? [];
  return (
    <div className="flex flex-col gap-6">
      <header>
        <h1 className="text-2xl font-semibold text-[#252B25]">
          Discover Creators
        </h1>
        <p className="mt-1 text-sm text-[#747A70]">
          Find creators with the content style and audience that fit your brand.
        </p>
      </header>

      <Card className="border-[#E4E7DE] shadow-none">
        <CardContent className="grid gap-3 p-4 sm:grid-cols-3">
          <label className="flex flex-col gap-1 text-sm font-medium text-[#252B25]">
            Category
            <Input
              value={niche}
              onChange={(event) => setNiche(event.target.value)}
              placeholder="Beauty, food..."
            />
          </label>
          <label className="flex flex-col gap-1 text-sm font-medium text-[#252B25]">
            Location
            <Input
              value={location}
              onChange={(event) => setLocation(event.target.value)}
              placeholder="City or state"
            />
          </label>
          <label className="flex flex-col gap-1 text-sm font-medium text-[#252B25]">
            Creator type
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
              <option value="hybrid">Both</option>
            </Select>
          </label>
        </CardContent>
      </Card>

      {creators.length === 0 ? (
        <EmptyState
          title="No creators match these filters"
          description="Try a broader category or location to discover more creators."
        />
      ) : (
        <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {creators.map((creator) => {
            const followers = creatorFollowers(creator.social_handles);
            const instagram = creator.social_handles.find(
              (handle) => handle.platform.toLowerCase() === "instagram",
            );
            return (
              <li key={creator.id}>
                <Card className="h-full border-[#E4E7DE] shadow-none">
                  <CardContent className="flex h-full flex-col gap-3 p-5">
                    <div>
                      <p className="text-lg font-semibold text-[#252B25]">
                        {creator.display_name ?? "Creator"}
                      </p>
                      {instagram ? (
                        <p className="mt-1 text-sm text-[#747A70]">
                          {instagram.handle}
                        </p>
                      ) : null}
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {creator.does_ugc ? <Badge>UGC</Badge> : null}
                      {creator.does_influencer ? (
                        <Badge>Influencer</Badge>
                      ) : null}
                      {creator.niches.slice(0, 3).map((nicheName) => (
                        <Badge key={nicheName}>{nicheName}</Badge>
                      ))}
                    </div>
                    {creator.bio ? (
                      <p className="line-clamp-3 text-sm leading-6 text-[#52664C]">
                        {creator.bio}
                      </p>
                    ) : null}
                    <div className="mt-auto space-y-1 text-sm text-[#747A70]">
                      {[creator.city, creator.state].filter(Boolean).length ? (
                        <p>
                          {[creator.city, creator.state].filter(Boolean).join(", ")}
                        </p>
                      ) : null}
                      {followers != null ? (
                        <p>{followers.toLocaleString()} followers</p>
                      ) : null}
                      {creator.portfolio_links.length ? (
                        <p>{creator.portfolio_links.length} portfolio sample(s)</p>
                      ) : null}
                    </div>
                    <Link
                      href={`/creators/${creator.id}`}
                      className="inline-flex min-h-10 items-center text-sm font-semibold text-[#344B35] hover:underline"
                    >
                      View Profile
                    </Link>
                  </CardContent>
                </Card>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
