"use client";

import * as React from "react";

const STORAGE_KEY_PREFIX = "profile-completion-dismissed";

/**
 * Hook to manage profile completion notification dismissal state.
 * The dismissal persists in localStorage until the next login (cleared on mount).
 * When profile becomes complete, the dismissal state is automatically cleared.
 */
export function useProfileCompletionDismissal(
  userId: string,
  isComplete: boolean,
): [boolean, () => void] {
  const storageKey = `${STORAGE_KEY_PREFIX}-${userId}`;
  const [isDismissed, setIsDismissed] = React.useState(() => {
    if (typeof window === "undefined") return false;
    try {
      return localStorage.getItem(storageKey) === "true";
    } catch {
      return false;
    }
  });

  // Clear dismissal when profile becomes complete
  React.useEffect(() => {
    if (isComplete && isDismissed) {
      try {
        localStorage.removeItem(storageKey);
        setIsDismissed(false);
      } catch {
        // Ignore storage errors
      }
    }
  }, [isComplete, isDismissed, storageKey]);

  const dismiss = React.useCallback(() => {
    try {
      localStorage.setItem(storageKey, "true");
      setIsDismissed(true);
    } catch {
      // Ignore storage errors
    }
  }, [storageKey]);

  // Don't show if complete, even if dismissed before
  const shouldHide = isComplete || isDismissed;

  return [shouldHide, dismiss];
}
