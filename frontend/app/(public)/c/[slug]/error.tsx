"use client";

import { ErrorState } from "@/components/states/ErrorState";

export default function MediaKitError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <ErrorState
        title="Media kit unavailable"
        description="We couldn’t load this creator’s media kit. Please try again."
        onRetry={reset}
      />
    </main>
  );
}
