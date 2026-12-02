"use client";

import Link from "next/link";
import { useCollaborations, useMyPayoutMethod } from "@/lib/api/queries";
import { LoadingState } from "@/components/states/LoadingState";
import { ErrorState } from "@/components/states/ErrorState";
import { EmptyState } from "@/components/states/EmptyState";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatINR } from "@/lib/money";

export default function CreatorEarningsPage() {
  const collaborationsQuery = useCollaborations();
  const payoutMethodQuery = useMyPayoutMethod();

  if (collaborationsQuery.isLoading || payoutMethodQuery.isLoading) {
    return <LoadingState />;
  }
  if (collaborationsQuery.isError || payoutMethodQuery.isError) {
    return (
      <ErrorState
        description="Could not load your earnings."
        onRetry={() => {
          void collaborationsQuery.refetch();
          void payoutMethodQuery.refetch();
        }}
      />
    );
  }

  const collaborations = collaborationsQuery.data ?? [];
  const hasPayoutDue = collaborations.some(
    (collaboration) =>
      collaboration.status === "approved" &&
      collaboration.payout_status !== "paid",
  );
  const payoutMethod = payoutMethodQuery.data;

  return (
    <div className="flex flex-col gap-6">
      <header>
        <p className="text-sm font-semibold text-rose-deep">Your creator earnings</p>
        <h1 className="mt-1 font-display text-3xl font-semibold text-ink">Earnings</h1>
        <p className="mt-2 text-sm leading-6 text-muted">
          Track collaboration payments and manage how you receive payouts.
        </p>
      </header>

      {collaborations.length ? (
        <section aria-labelledby="payments-heading">
          <h2 id="payments-heading" className="mb-3 font-display text-xl font-semibold text-ink">
            Collaboration payments
          </h2>
          <ul className="grid gap-3 md:grid-cols-2">
            {collaborations.map((collaboration) => (
              <li key={collaboration.id}>
                <Card className="border-line shadow-soft">
                  <CardContent className="flex flex-col gap-3 p-5">
                    <div className="flex items-start justify-between gap-3">
                      <p className="font-medium text-ink">
                        Collaboration {collaboration.id.slice(0, 8)}
                      </p>
                      <Badge
                        tone={
                          collaboration.payout_status === "paid"
                            ? "success"
                            : "neutral"
                        }
                      >
                        {collaboration.payout_status}
                      </Badge>
                    </div>
                    <p className="font-display text-xl font-semibold text-ink">
                      {formatINR(collaboration.price_paise)}
                    </p>
                    <div className="flex flex-wrap gap-2 text-sm text-muted">
                      <span>
                        Funding: <span className="text-ink-soft">{collaboration.funding_status}</span>
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>
                        Collaboration: <span className="text-ink-soft">{collaboration.status}</span>
                      </span>
                    </div>
                    <Link
                      href={`/creator/collaborations/${collaboration.id}`}
                      className="inline-flex min-h-11 items-center text-sm font-semibold text-rose-deep hover:underline"
                    >
                      View collaboration
                    </Link>
                  </CardContent>
                </Card>
              </li>
            ))}
          </ul>
        </section>
      ) : (
        <EmptyState
          title="Your earnings will appear here"
          description="Once you start a collaboration, you can track its payment and payout status here."
        />
      )}

      {payoutMethod || collaborations.length > 0 ? (
        <Card className="border-line shadow-soft">
          <CardHeader>
            <CardTitle>Payout method</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-4 pt-4 sm:flex-row sm:items-center sm:justify-between">
            {payoutMethod ? (
              <div className="text-sm text-ink-soft">
                <p className="font-medium text-ink">
                  {payoutMethod.method === "upi" ? "UPI" : "Bank account"}
                  {payoutMethod.verified ? " · Verified" : ""}
                </p>
                <p className="mt-1 text-muted">
                  {payoutMethod.method === "upi"
                    ? payoutMethod.upi_vpa_masked
                    : `Account ending ${payoutMethod.account_number_last4 ?? ""}`}
                </p>
              </div>
            ) : (
              <p className="text-sm text-muted">
                {hasPayoutDue
                  ? "An approved payout is ready. Add a payout method to receive it."
                  : "Add a payout method when you are ready, so it is in place before your first payout."}
              </p>
            )}
            <Link
              href="/creator/payout-method"
              className="inline-flex min-h-11 items-center justify-center self-start rounded-xl border border-line bg-white px-4 text-sm font-medium text-ink hover:bg-cream sm:self-auto"
            >
              {payoutMethod ? "Manage payout method" : "Add payout method"}
            </Link>
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
}
