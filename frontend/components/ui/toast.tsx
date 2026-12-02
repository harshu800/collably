"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

type Toast = {
  id: number;
  title: string;
  description?: string;
  tone?: "success" | "error" | "info";
};

interface ToastContextShape {
  push: (t: Omit<Toast, "id">) => void;
}
const ToastContext = React.createContext<ToastContextShape | null>(null);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = React.useState<Toast[]>([]);
  const push = React.useCallback((t: Omit<Toast, "id">) => {
    const id = Date.now() + Math.floor(Math.random() * 1000);
    setToasts((xs) => [...xs, { id, ...t }]);
    setTimeout(() => {
      setToasts((xs) => xs.filter((x) => x.id !== id));
    }, 5000);
  }, []);
  return (
    <ToastContext.Provider value={{ push }}>
      {children}
      <div
        aria-live="polite"
        aria-atomic="true"
        className="pointer-events-none fixed bottom-24 right-3 z-50 flex w-[calc(100%-1.5rem)] max-w-sm flex-col gap-2 sm:bottom-4 sm:right-4 sm:w-full"
      >
        {toasts.map((t) => (
          <div
            key={t.id}
            className={cn(
              "pointer-events-auto rounded-2xl border bg-white p-4 shadow-card",
              t.tone === "error" && "border-[#F1C5CA]",
              t.tone === "success" && "border-[#C7D9C9]",
              (!t.tone || t.tone === "info") && "border-line",
            )}
          >
            <p className="text-sm font-semibold text-ink">{t.title}</p>
            {t.description ? (
              <p className="mt-0.5 text-sm text-muted">{t.description}</p>
            ) : null}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextShape {
  const ctx = React.useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used within ToastProvider");
  return ctx;
}
