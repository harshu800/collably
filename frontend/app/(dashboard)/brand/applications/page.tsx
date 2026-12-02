"use client";

import Link from "next/link";
import { useCampaigns } from "@/lib/api/queries";
import { LoadingState } from "@/components/states/LoadingState";
import { ErrorState } from "@/components/states/ErrorState";
import { EmptyState } from "@/components/states/EmptyState";

export default function BrandApplicationsPage() {
  const q = useCampaigns({ page: 1, page_size: 50 });
  if (q.isLoading) return <LoadingState />;
  if (q.isError) return <ErrorState onRetry={() => q.refetch()} />;
  if (!q.data || q.data.items.length === 0) {
    return (
      <EmptyState
        title="No applications yet"
        description="Creator applications will appear here when creators apply to your campaigns."
        action={
          <Link
            href="/brand/campaigns/new"
            className="inline-flex min-h-10 items-center rounded-md bg-[#344B35] px-4 text-sm font-medium text-white"
          >
            Create a campaign
          </Link>
        }
      />
    );
  }
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-semibold text-[#252B25]">Applications</h1>
      <p className="text-sm text-[#747A70]">
        Pick a campaign to review its applications.
      </p>
      <ul className="grid gap-3 md:grid-cols-2">
        {q.data.items.map((c) => (
          <li key={c.id}>
            <Link
              href={`/brand/campaigns/${c.id}`}
              className="block rounded-lg border border-[#E4E7DE] bg-white p-4 hover:border-[#66785F]"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-semibold text-[#252B25]">{c.title}</p>
                  <p className="mt-1 text-sm capitalize text-[#747A70]">
                    {c.type} campaign
                  </p>
                </div>
                <span className="text-sm font-medium text-[#344B35]">
                  Review
                </span>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
