"use client";

import * as React from "react";
import Link from "next/link";
import { useAuth } from "@clerk/nextjs";
import { useCampaign, useMyProfile, useSubmitApplication } from "@/lib/api/queries";
import { LoadingState } from "@/components/states/LoadingState";
import { ErrorState } from "@/components/states/ErrorState";
import { EmptyState } from "@/components/states/EmptyState";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { formatINR } from "@/lib/money";
import { Dialog, DialogDescription, DialogFooter, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { paiseFromRupees } from "@/lib/money";

export default function CampaignDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const q = useCampaign(params.id);
  if (q.isLoading) {
    return (
      <main className="mx-auto max-w-3xl px-6 py-10">
        <LoadingState label="Loading campaign" />
      </main>
    );
  }
  if (q.isError) {
    return (
      <main className="mx-auto max-w-3xl px-6 py-10">
        <ErrorState
          description="This campaign could not be loaded."
          onRetry={() => q.refetch()}
        />
      </main>
    );
  }
  const c = q.data;
  if (!c) {
    return (
      <main className="mx-auto max-w-3xl px-6 py-10">
        <EmptyState title="Not found" />
      </main>
    );
  }
  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-6 px-6 py-10">
      <header className="relative overflow-hidden rounded-[26px] border border-rose-pale bg-[linear-gradient(120deg,#FFF8F5_0%,#FDEBE7_52%,#F4F0E9_100%)] p-6 sm:p-8">
        <p className="text-sm font-semibold text-rose-deep">Campaign brief</p>
        <h1 className="mt-2 font-display text-3xl font-semibold text-ink sm:text-4xl">{c.title}</h1>
        <div className="flex flex-wrap gap-1">
          <Badge tone="info">{c.type}</Badge>
          <Badge>{c.status}</Badge>
          {c.niches.map((n) => (
            <Badge key={n}>{n}</Badge>
          ))}
        </div>
      </header>
      {c.description ? (
        <Card>
          <CardContent className="whitespace-pre-wrap text-sm text-slate-700">
            {c.description}
          </CardContent>
        </Card>
      ) : null}
      <div className="grid gap-4 sm:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Budget</CardTitle>
          </CardHeader>
          <CardContent>{formatINR(c.budget_paise)}</CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Revision limit</CardTitle>
          </CardHeader>
          <CardContent>{c.revision_limit}</CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Creators needed</CardTitle>
          </CardHeader>
          <CardContent>{c.number_of_creators}</CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Deadline</CardTitle>
          </CardHeader>
          <CardContent>
            {c.submission_deadline
              ? new Date(c.submission_deadline).toLocaleString()
              : "Not set"}
          </CardContent>
        </Card>
      </div>
      {c.usage_rights ? (
        <Card>
          <CardHeader>
            <CardTitle>Usage rights</CardTitle>
          </CardHeader>
          <CardContent className="whitespace-pre-wrap text-sm text-slate-700">
            {c.usage_rights}
          </CardContent>
        </Card>
      ) : null}
      <CampaignApplyAction
        campaignId={c.id}
        status={c.status}
        budgetPaise={c.budget_paise}
      />
    </main>
  );
}

function CampaignApplyAction({
  campaignId,
  status,
  budgetPaise,
}: {
  campaignId: string;
  status: string;
  budgetPaise: number;
}) {
  const { isLoaded, isSignedIn } = useAuth();
  const profile = useMyProfile({ enabled: isLoaded && isSignedIn === true });
  const apply = useSubmitApplication(campaignId);
  const [submitted, setSubmitted] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [pitch, setPitch] = React.useState("");
  const [quotedRupees, setQuotedRupees] = React.useState("");

  if (status !== "open") {
    return (
      <p className="text-sm text-slate-600">
        This campaign is no longer accepting applications.
      </p>
    );
  }

  if (!isLoaded) return <LoadingState label="Checking your account" />;

  if (!isSignedIn) {
    return (
      <Link
        href={`/sign-in?next=${encodeURIComponent(`/campaigns/${campaignId}`)}`}
        className="inline-flex min-h-11 items-center justify-center rounded-xl bg-rose-deep px-5 text-base font-semibold text-white hover:bg-[#a44754]"
      >
        Sign in to apply for collaboration
      </Link>
    );
  }

  if (profile.isLoading) return <LoadingState label="Checking your account" />;
  if (profile.isError) {
    return (
      <ErrorState
        description="Could not check your account before applying."
        onRetry={() => profile.refetch()}
      />
    );
  }
  if (profile.data?.role === null || (
    profile.data?.role === "creator" &&
    profile.data.creator?.is_onboarded !== true
  )) {
    return (
      <Link
        href={
          profile.data?.role === "creator"
            ? "/creator/onboarding"
            : "/onboarding"
        }
        className="inline-flex min-h-11 items-center justify-center rounded-xl bg-rose-deep px-5 text-base font-semibold text-white hover:bg-[#a44754]"
      >
        Finish setup to apply
      </Link>
    );
  }
  if (profile.data?.role !== "creator") {
    return (
      <p className="text-sm text-slate-600">
        Only creator accounts can apply to campaigns.
      </p>
    );
  }

  if (submitted) {
    return (
      <div className="flex flex-col items-start gap-2">
        <p className="text-sm font-medium text-green-700">
          Your application has been sent.
        </p>
        <Link
          href="/creator/applications"
          className="text-sm font-semibold text-rose-deep underline"
        >
          View your applications
        </Link>
      </div>
    );
  }

  const portfolioLinks = profile.data.creator?.portfolio_links ?? [];

  return (
    <div className="sticky bottom-4 z-20 flex flex-col items-stretch gap-2 rounded-2xl border border-line bg-white/95 p-3 shadow-card backdrop-blur sm:static sm:items-start sm:border-0 sm:bg-transparent sm:p-0 sm:shadow-none">
      <Button
        disabled={apply.isPending}
        onClick={() => {
          setError(null);
          setDialogOpen(true);
        }}
        className="w-full sm:w-auto"
      >
        Apply for collaboration
      </Button>
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <form
          onSubmit={async (event) => {
            event.preventDefault();
          setError(null);
          if (pitch.trim().length < 20) {
            setError("Add a short introduction of at least 20 characters.");
            return;
          }
          let proposedPrice: number | undefined;
          if (quotedRupees.trim()) {
            try {
              proposedPrice = paiseFromRupees(quotedRupees);
            } catch {
              setError("Enter a valid rate in rupees.");
              return;
            }
          }
          try {
            await apply.mutateAsync({
              pitch: pitch.trim(),
              ...(proposedPrice == null
                ? {}
                : { proposed_price_paise: proposedPrice }),
              portfolio_links: portfolioLinks.map(({ label, url }) => ({
                label,
                url,
              })),
            });
            setSubmitted(true);
            setDialogOpen(false);
          } catch (submissionError) {
            setError(
              submissionError instanceof Error
                ? submissionError.message
                : "Your application could not be sent.",
            );
          }
          }}
          className="flex flex-col gap-4"
        >
          <div>
            <DialogTitle>Apply to this campaign</DialogTitle>
            <DialogDescription>
              Tell the brand why you’re a good fit. Your profile and samples will be included.
            </DialogDescription>
          </div>
          <label className="flex flex-col gap-1.5 text-sm font-medium text-ink">
            Your pitch
            <Textarea
              required
              minLength={20}
              maxLength={1200}
              rows={5}
              value={pitch}
              onChange={(event) => setPitch(event.target.value)}
              placeholder="Share your idea for this brief and what makes your content a great fit."
              aria-label="Your pitch"
            />
            <span className="text-right text-xs font-normal text-muted">
              {pitch.length}/1200
            </span>
          </label>
          <label className="flex flex-col gap-1.5 text-sm font-medium text-ink">
            Your rate in rupees <span className="font-normal text-muted">(optional)</span>
            <Input
              type="number"
              min="0"
              max={budgetPaise / 100}
              step="0.01"
              inputMode="decimal"
              value={quotedRupees}
              onChange={(event) => setQuotedRupees(event.target.value)}
              placeholder={`Campaign budget ${formatINR(budgetPaise)}`}
            />
          </label>
          {error ? <p role="alert" className="text-sm text-[#8F2935]">{error}</p> : null}
          <p className="text-xs leading-5 text-muted">
            {portfolioLinks.length
              ? `${portfolioLinks.length} portfolio sample${portfolioLinks.length === 1 ? "" : "s"} will be shared with your application.`
              : "Add work samples from My Profile before applying to include a portfolio link."}
          </p>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setDialogOpen(false)}
              disabled={apply.isPending}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={apply.isPending || pitch.trim().length < 20}>
              {apply.isPending ? "Sending…" : "Send application"}
            </Button>
          </DialogFooter>
        </form>
      </Dialog>
    </div>
  );
}
