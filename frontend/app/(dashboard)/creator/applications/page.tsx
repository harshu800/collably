"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, Check, Clock3, X } from "lucide-react";
import { useCampaign, useMyApplications, useWithdrawApplication } from "@/lib/api/queries";
import type { Application } from "@/lib/api/types";
import { LoadingState } from "@/components/states/LoadingState";
import { ErrorState } from "@/components/states/ErrorState";
import { EmptyState } from "@/components/states/EmptyState";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { formatDisplayText } from "@/lib/format-text";

const statusTones: Record<string, "success" | "warning" | "danger" | "neutral"> = {
  accepted: "success",
  shortlisted: "warning",
  invited: "warning",
  rejected: "danger",
  withdrawn: "neutral",
  submitted: "neutral",
};

function ApplicationCard({
  application,
  onWithdraw,
  withdrawing,
}: {
  application: Application;
  onWithdraw: () => void;
  withdrawing: boolean;
}) {
  const campaign = useCampaign(application.campaign_id);
  const steps =
    application.status === "rejected"
      ? ["submitted", "reviewed", "rejected"]
      : ["submitted", "shortlisted", "accepted"];
  const statusIndex = steps.indexOf(application.status);
  const canWithdraw = ["submitted", "shortlisted", "invited"].includes(
    application.status,
  );

  return (
    <Card className="border-line shadow-soft">
      <CardContent className="p-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <p className="text-xs font-medium text-muted">
              Applied {new Date(application.created_at).toLocaleDateString("en-IN")}
            </p>
            <h2 className="mt-1 truncate font-display text-xl font-semibold text-ink">
              {campaign.data?.title ?? (campaign.isError ? "Campaign brief" : "Loading campaign…")}
            </h2>
            {campaign.data?.niches.length ? (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {campaign.data.niches.slice(0, 3).map((niche) => (
                  <Badge key={niche}>{formatDisplayText(niche)}</Badge>
                ))}
              </div>
            ) : null}
          </div>
          <Badge tone={statusTones[application.status] ?? "neutral"}>
            {formatDisplayText(application.status)}
          </Badge>
        </div>

        {["submitted", "shortlisted", "accepted"].includes(application.status) ? (
          <ol aria-label="Application status timeline" className="mt-5 grid grid-cols-3 gap-2">
            {steps.map((step, index) => {
              const complete = statusIndex >= index;
              const Icon = complete ? Check : Clock3;
              return (
                <li
                  key={step}
                  className={`flex items-center gap-2 border-t-2 pt-2 text-xs capitalize ${
                    complete ? "border-rose-deep font-semibold text-ink" : "border-line text-muted"
                  }`}
                >
                  <Icon size={14} aria-hidden="true" />
                  {formatDisplayText(step)}
                </li>
              );
            })}
          </ol>
        ) : null}

        {application.pitch ? (
          <p className="mt-4 line-clamp-2 text-sm leading-6 text-ink-soft">
            {application.pitch}
          </p>
        ) : null}

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
          <Link
            href={`/campaigns/${application.campaign_id}`}
            className="inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-rose-deep hover:underline"
          >
            View campaign <ArrowRight size={15} aria-hidden="true" />
          </Link>
          {canWithdraw ? (
            <Button
              variant="ghost"
              size="sm"
              disabled={withdrawing}
              onClick={onWithdraw}
            >
              Withdraw application
            </Button>
          ) : null}
        </div>
      </CardContent>
    </Card>
  );
}

export default function CreatorApplicationsPage() {
  const query = useMyApplications();
  const withdraw = useWithdrawApplication();
  const [status, setStatus] = React.useState("all");

  if (query.isLoading) return <LoadingState />;
  if (query.isError) {
    return (
      <ErrorState
        description="Could not load your applications."
        onRetry={() => query.refetch()}
      />
    );
  }
  const applications = query.data ?? [];
  const filtered =
    status === "all"
      ? applications
      : applications.filter((application) => application.status === status);

  return (
    <div className="flex flex-col gap-6">
      <header>
        <p className="text-sm font-semibold text-rose-deep">Your campaign journey</p>
        <h1 className="mt-1 font-display text-3xl font-semibold text-ink">
          My applications
        </h1>
        <p className="mt-2 text-sm leading-6 text-muted">
          Keep track of your pitches and hear back from brands here.
        </p>
      </header>

      {applications.length === 0 ? (
        <EmptyState
          title="Your next opportunity starts here"
          description="Applications you send to brands will appear here with their latest status."
          action={
            <Link
              href="/creator/campaigns"
              className="inline-flex min-h-11 items-center justify-center rounded-xl bg-rose-deep px-4 text-sm font-semibold text-white hover:bg-[#a44754]"
            >
              Explore campaigns
            </Link>
          }
        />
      ) : (
        <>
          <Tabs value={status} defaultValue="all" onValueChange={setStatus}>
            <TabsList aria-label="Filter applications by status">
              <TabsTrigger value="all">All ({applications.length})</TabsTrigger>
              {["submitted", "shortlisted", "accepted", "rejected"].map((item) => (
                <TabsTrigger key={item} value={item}>
                  {formatDisplayText(item)} ({applications.filter((app) => app.status === item).length})
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
          {filtered.length ? (
            <ul className="flex flex-col gap-4">
              {filtered.map((application) => (
                <li key={application.id}>
                  <ApplicationCard
                    application={application}
                    withdrawing={withdraw.isPending}
                    onWithdraw={() => withdraw.mutate(application.id)}
                  />
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState
              title={`No ${status} applications`}
              description="Try another status filter to see the rest of your applications."
            />
          )}
        </>
      )}
    </div>
  );
}
