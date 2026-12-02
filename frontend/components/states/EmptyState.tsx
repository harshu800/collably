import * as React from "react";
import { Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

export function EmptyState({
  title,
  description,
  action,
  className,
}: {
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex min-h-[12rem] flex-col items-center justify-center rounded-card border border-line bg-white p-6 text-center shadow-soft sm:p-8",
        className,
      )}
    >
      <span className="mb-3 grid h-12 w-12 place-items-center rounded-2xl bg-rose-wash text-rose-deep">
        <Sparkles aria-hidden="true" size={21} />
      </span>
      <h3 className="font-display text-xl font-semibold text-ink">{title}</h3>
      {description ? (
        <p className="mt-2 max-w-md text-sm leading-6 text-muted">{description}</p>
      ) : null}
      {action ? <div className="mt-3">{action}</div> : null}
    </div>
  );
}
