import { cn } from "@/lib/utils";

export function LoadingState({
  label = "Loading",
  className,
}: {
  label?: string;
  className?: string;
}) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        "flex min-h-[14rem] flex-col items-center justify-center gap-3 rounded-card border border-line bg-white p-6 text-sm text-muted",
        className,
      )}
    >
      <span className="h-10 w-10 animate-pulse rounded-full bg-rose-pale" aria-hidden="true" />
      <span>{label}…</span>
    </div>
  );
}
