import * as React from "react";
import { cn } from "@/lib/utils";

type Tone = "neutral" | "success" | "warning" | "danger" | "info";

const toneClasses: Record<Tone, string> = {
  neutral: "bg-cream-deep text-ink-soft",
  success: "bg-sage-wash text-sage",
  warning: "bg-[#FFF2D8] text-[#76500A]",
  danger: "bg-[#FCE5E7] text-[#8F2935]",
  info: "bg-rose-wash text-rose-deep",
};

export function Badge({
  className,
  tone = "neutral",
  ...props
}: React.HTMLAttributes<HTMLSpanElement> & { tone?: Tone }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold",
        toneClasses[tone],
        className,
      )}
      {...props}
    />
  );
}
