"use client";

import * as React from "react";
import Link from "next/link";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { ProfileCompletionResult } from "@/lib/profile-completion";

interface ProfileCompletionNotificationProps {
  role: "creator" | "brand";
  completion: ProfileCompletionResult;
  onDismiss: () => void;
}

export function ProfileCompletionNotification({
  role,
  completion,
  onDismiss,
}: ProfileCompletionNotificationProps) {
  if (completion.isComplete) {
    return null;
  }

  const profilePath = role === "creator" ? "/creator/profile" : "/brand/profile";

  return (
    <div
      className="mb-6 rounded-xl border border-brand-leaf/20 bg-brand-cream p-4 shadow-sm sm:p-5"
      role="status"
      aria-live="polite"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h2 className="text-base font-semibold text-brand-ink sm:text-lg">
              Complete your profile
            </h2>
            <span className="shrink-0 rounded-full bg-brand-leaf/10 px-2 py-0.5 text-xs font-medium text-brand-leaf">
              {completion.percent}%
            </span>
          </div>
          <p className="mt-1 text-sm text-brand-muted">
            Add these details to get started with collaborations:
          </p>
          <ul className="mt-3 space-y-1.5">
            {completion.missingItems.map((item) => (
              <li
                key={item}
                className="flex items-start gap-2 text-sm text-brand-ink"
              >
                <span className="mt-0.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-leaf" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
          <div className="mt-4">
            <Link href={profilePath}>
              <Button
                size="sm"
                className="bg-brand-leaf text-white hover:bg-brand-leaf/90"
              >
                Complete profile
              </Button>
            </Link>
          </div>
        </div>
        <button
          onClick={onDismiss}
          className="shrink-0 rounded-lg p-1 text-brand-muted transition-colors hover:bg-brand-leaf/10 hover:text-brand-ink focus:outline-none focus:ring-2 focus:ring-brand-leaf focus:ring-offset-2"
          aria-label="Dismiss notification"
        >
          <X className="h-5 w-5" />
        </button>
      </div>
    </div>
  );
}
