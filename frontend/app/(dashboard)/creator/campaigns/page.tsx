"use client";

import * as React from "react";
import { Search } from "lucide-react";
import { useCampaigns, useMyProfile, usePublicBrand } from "@/lib/api/queries";
import { publicFileUrl } from "@/lib/api/client";
import { LoadingState } from "@/components/states/LoadingState";
import { ErrorState } from "@/components/states/ErrorState";
import { EmptyState } from "@/components/states/EmptyState";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { CampaignCard } from "@/components/ui/CampaignCard";

function CampaignWithBrand({ campaign }: { campaign: NonNullable<ReturnType<typeof useCampaigns>["data"]>["items"][number] }) {
  const brand = usePublicBrand(campaign.brand_id);
  const profile = useMyProfile().data?.creator;
  return (
    <CampaignCard
      campaign={campaign}
      isFoundingCreator={Boolean(profile?.is_founding_creator)}
      brandName={brand.data?.company_name}
      brandImage={
        brand.data?.logo_file_id
          ? publicFileUrl(brand.data.logo_file_id)
          : null
      }
    />
  );
}

export default function CreatorCampaignsPage() {
  const profileQuery = useMyProfile();
  const [search, setSearch] = React.useState("");
  const [category, setCategory] = React.useState("");
  const [campaignType, setCampaignType] = React.useState("");
  const [platform, setPlatform] = React.useState("");
  const [deliverableKind, setDeliverableKind] = React.useState("");
  const [language, setLanguage] = React.useState("");
  const [budgetMax, setBudgetMax] = React.useState("");
  const [sort, setSort] = React.useState("recommended");
  const parsedBudget = budgetMax.trim() ? Number(budgetMax) : undefined;
  const query = useCampaigns({
    page: 1,
    page_size: 30,
    ...(category.trim() ? { niche: category.trim() } : {}),
    ...(campaignType ? { type: campaignType } : {}),
    ...(language.trim() ? { language: language.trim() } : {}),
    ...(parsedBudget != null && Number.isFinite(parsedBudget) && parsedBudget >= 0
      ? { budget_max: Math.round(parsedBudget * 100) }
      : {}),
  });

  if (query.isLoading) return <LoadingState />;
  if (query.isError) return <ErrorState onRetry={() => query.refetch()} />;

  const normalizedSearch = search.trim().toLocaleLowerCase();
  const availablePlatforms = [...new Set(
    (query.data?.items ?? []).flatMap((campaign) => campaign.platforms),
  )].sort();
  const availableDeliverables = [...new Set(
    (query.data?.items ?? []).flatMap((campaign) =>
      campaign.deliverable_spec
        .map((item) => item.kind)
        .filter((kind): kind is string => typeof kind === "string"),
    ),
  )].sort();
  const campaigns = (query.data?.items ?? [])
    .filter((campaign) => campaign.status === "open")
    .filter((campaign) => !platform || campaign.platforms.includes(platform))
    .filter(
      (campaign) =>
        !deliverableKind ||
        campaign.deliverable_spec.some((item) => item.kind === deliverableKind),
    )
    .filter((campaign) => {
      if (!normalizedSearch) return true;
      const searchable = [
        campaign.title,
        campaign.description ?? "",
        campaign.niches.join(" "),
        campaign.platforms.join(" "),
        campaign.languages.join(" "),
        JSON.stringify(campaign.deliverable_spec),
      ]
        .join(" ")
        .toLocaleLowerCase();
      return searchable.includes(normalizedSearch);
    })
    .sort((a, b) => {
      if (sort === "budget") return b.budget_paise - a.budget_paise;
      if (sort === "deadline") {
        return (
          (a.submission_deadline
            ? new Date(a.submission_deadline).getTime()
            : Number.POSITIVE_INFINITY) -
          (b.submission_deadline
            ? new Date(b.submission_deadline).getTime()
            : Number.POSITIVE_INFINITY)
        );
      }
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    });

  return (
    <div className="flex flex-col gap-6">
      <header>
        <p className="text-sm font-semibold text-rose-deep">Find your next brief</p>
        <h1 className="mt-1 font-display text-3xl font-semibold text-ink">
          Discover campaigns
        </h1>
        <p className="mt-2 text-sm leading-6 text-muted">
          Explore open opportunities from brands looking for creators like you.
        </p>
        <p className="mt-1 text-xs text-muted">
          Founding Creators get eligible campaigns 48 hours early.
        </p>
      </header>

      <Card className="border-line shadow-soft">
        <CardContent className="grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-4">
          <label className="relative sm:col-span-2 lg:col-span-2">
            <span className="sr-only">Search campaigns</span>
            <Search
              size={17}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted"
              aria-hidden="true"
            />
            <Input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search campaigns, content, platforms…"
              className="pl-10"
            />
          </label>
          <label className="text-xs font-medium text-muted">
            <span className="sr-only">Category</span>
            <Input
              value={category}
              onChange={(event) => setCategory(event.target.value)}
              placeholder="Category"
            />
          </label>
          <label>
            <span className="sr-only">Platform</span>
            <Select value={platform} onChange={(event) => setPlatform(event.target.value)}>
              <option value="">All platforms</option>
              {availablePlatforms.map((item) => (
                <option key={item} value={item}>{item}</option>
              ))}
            </Select>
          </label>
          <label>
            <span className="sr-only">Deliverable type</span>
            <Select
              value={deliverableKind}
              onChange={(event) => setDeliverableKind(event.target.value)}
            >
              <option value="">All deliverables</option>
              {availableDeliverables.map((item) => (
                <option key={item} value={item}>
                  {item === "file" ? "File" : item === "link" ? "Link" : item}
                </option>
              ))}
            </Select>
          </label>
          <label className="text-xs font-medium text-muted">
            <span className="sr-only">Campaign type</span>
            <Select
              value={campaignType}
              onChange={(event) => setCampaignType(event.target.value)}
              aria-label="Campaign type"
            >
              <option value="">All campaign types</option>
              <option value="ugc">UGC</option>
              <option value="influencer">Influencer</option>
              <option value="hybrid">UGC + Influencer</option>
            </Select>
          </label>
          <label className="text-xs font-medium text-muted">
            <span className="sr-only">Language</span>
            <Input
              value={language}
              onChange={(event) => setLanguage(event.target.value)}
              placeholder="Language"
            />
          </label>
          <label className="text-xs font-medium text-muted">
            <span className="sr-only">Maximum budget in rupees</span>
            <Input
              type="number"
              min="0"
              inputMode="numeric"
              value={budgetMax}
              onChange={(event) => setBudgetMax(event.target.value)}
              placeholder="Max budget (₹)"
            />
          </label>
          <label className="text-xs font-medium text-muted sm:col-span-2 lg:col-span-1">
            <span className="sr-only">Sort campaigns</span>
            <Select value={sort} onChange={(event) => setSort(event.target.value)}>
              <option value="recommended">Newest</option>
              <option value="budget">Highest budget</option>
              <option value="deadline">Closing soon</option>
            </Select>
          </label>
        </CardContent>
      </Card>

      {campaigns.length === 0 ? (
        <EmptyState
          title={query.data?.items.length ? "No campaigns match those filters" : "No campaigns open right now"}
          description={
            query.data?.items.length
              ? "Try a broader search or clear a filter to see more opportunities."
              : profileQuery.data?.creator?.is_founding_creator
                ? "You'll get first access when brands post campaigns."
                : "There are no open campaigns right now. You can polish your profile while you wait."
          }
          action={
            query.data?.items.length ? (
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setCategory("");
                  setCampaignType("");
                  setLanguage("");
                  setBudgetMax("");
                  setPlatform("");
                  setDeliverableKind("");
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
          {campaigns.map((campaign) => (
            <li key={campaign.id}>
              <CampaignWithBrand campaign={campaign} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
