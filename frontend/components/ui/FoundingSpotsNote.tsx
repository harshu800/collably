"use client";

import { useFoundingSpots } from "@/lib/api/queries";

export function FoundingSpotsNote() {
  const query = useFoundingSpots();
  if (query.isLoading) {
    return (
      <p className="h-5 w-56 animate-pulse rounded bg-rose-wash" aria-label="Loading Founding Creator spots" />
    );
  }
  if (query.isError || !query.data) {
    return (
      <p role="status" className="text-sm text-muted">
        Founding Creator availability is temporarily unavailable.
      </p>
    );
  }
  return (
    <p className="text-sm font-semibold text-rose-deep">
      {query.data.spots_left} of {query.data.limit} Founding Creator spots left
    </p>
  );
}
