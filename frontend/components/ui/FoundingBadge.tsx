import { Crown } from "lucide-react";
import { cn } from "@/lib/utils";

const sizeClasses = {
  sm: "gap-1 px-2 py-1 text-[10px]",
  md: "gap-1.5 px-2.5 py-1.5 text-xs",
  lg: "gap-2 px-3 py-2 text-sm",
} as const;

export function FoundingBadge({
  number,
  size = "md",
}: {
  number: number;
  size?: keyof typeof sizeClasses;
}) {
  return (
    <span
      aria-label={`Founding Creator #${number}`}
      className={cn(
        "inline-flex w-fit items-center rounded-full border border-[#E8C994] bg-[linear-gradient(110deg,#FFF1CC_0%,#F9DCD6_100%)] font-semibold text-[#71451E] shadow-sm",
        sizeClasses[size],
      )}
    >
      <Crown size={size === "sm" ? 12 : size === "md" ? 14 : 16} aria-hidden="true" />
      <span>Founding Creator #{number}</span>
    </span>
  );
}
