"use client";

import Link from "next/link";
import * as React from "react";
import { useCollaborations } from "@/lib/api/queries";
import { LoadingState } from "@/components/states/LoadingState";
import { ErrorState } from "@/components/states/ErrorState";
import { EmptyState } from "@/components/states/EmptyState";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CollaborationCard } from "@/components/ui/CollaborationCard";

export function CollaborationList({ role }: { role: "creator" | "brand" }) {
  const query = useCollaborations();
  const [filter, setFilter] = React.useState("active");

  if (query.isLoading) return <LoadingState />;
  if (query.isError) {
    return (
      <ErrorState
        description="Could not load collaborations."
        onRetry={() => query.refetch()}
      />
    );
  }

  const collaborations = query.data ?? [];
  const active = collaborations.filter(
    (item) => !["completed", "cancelled"].includes(item.status),
  );
  const completed = collaborations.filter((item) =>
    ["completed", "cancelled"].includes(item.status),
  );
  const filtered =
    filter === "all"
      ? collaborations
      : filter === "completed"
        ? completed
        : active;
  const creator = role === "creator";

  return (
    <div className="flex flex-col gap-6">
      <header>
        <p className="text-sm font-semibold text-rose-deep">
          {creator ? "Your work with brands" : "Your work with creators"}
        </p>
        <h1 className="mt-1 font-display text-3xl font-semibold text-ink">
          Collaborations
        </h1>
        <p className="mt-2 text-sm leading-6 text-muted">
          Follow each project from its brief through content review and payout.
        </p>
      </header>

      <Tabs value={filter} defaultValue="active" onValueChange={setFilter}>
        <TabsList aria-label="Filter collaborations">
          <TabsTrigger value="active">Active ({active.length})</TabsTrigger>
          <TabsTrigger value="completed">Completed ({completed.length})</TabsTrigger>
          <TabsTrigger value="all">All ({collaborations.length})</TabsTrigger>
        </TabsList>
      </Tabs>

      {filtered.length ? (
        <ul className="grid gap-4 xl:grid-cols-2">
          {filtered.map((collaboration) => (
            <li key={collaboration.id}>
              <CollaborationCard collaboration={collaboration} role={role} />
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState
          title={
            filter === "completed"
              ? "No completed collaborations yet"
              : creator
                ? "Your next collaboration starts with a great application"
                : "Your collaborations will appear here"
          }
          description={
            creator
              ? "When a brand accepts an application, the project brief, progress and payout details will appear here."
              : "Accept an application to work with a creator. Project progress and payment details will be tracked here."
          }
          action={
            creator ? (
              <Link
                href="/creator/campaigns"
                className="inline-flex min-h-11 items-center justify-center rounded-xl bg-rose-deep px-4 text-sm font-semibold text-white hover:bg-[#a44754]"
              >
                Explore campaigns
              </Link>
            ) : (
              <Link
                href="/brand/creators"
                className="inline-flex min-h-11 items-center justify-center rounded-xl bg-rose-deep px-4 text-sm font-semibold text-white hover:bg-[#a44754]"
              >
                Discover creators
              </Link>
            )
          }
        />
      )}
    </div>
  );
}
