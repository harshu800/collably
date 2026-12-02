import type { LucideIcon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export function StatTile({
  label,
  value,
  icon: Icon,
  detail,
  className,
}: {
  label: string;
  value: string | number;
  icon: LucideIcon;
  detail?: string;
  className?: string;
}) {
  return (
    <Card className={cn("min-w-[155px] border-line bg-white shadow-soft", className)}>
      <CardContent className="flex items-start justify-between gap-3 p-4 sm:p-5">
        <div className="min-w-0">
          <p className="text-xs font-medium text-muted">{label}</p>
          <p className="mt-1 font-display text-2xl font-semibold leading-tight text-ink">
            {value}
          </p>
          {detail ? <p className="mt-1 text-[11px] text-muted">{detail}</p> : null}
        </div>
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-rose-wash text-rose-deep">
          <Icon size={17} aria-hidden="true" />
        </span>
      </CardContent>
    </Card>
  );
}
