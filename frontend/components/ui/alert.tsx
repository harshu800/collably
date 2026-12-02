import * as React from "react";
import { cn } from "@/lib/utils";

type Tone = "info" | "warning" | "danger" | "success";

const toneClasses: Record<Tone, string> = {
  info: "border-rose-pale bg-rose-wash text-rose-deep",
  warning: "border-[#F3D28B] bg-[#FFF8E8] text-[#76500A]",
  danger: "border-[#F1C5CA] bg-[#FFF0F1] text-[#8F2935]",
  success: "border-[#C7D9C9] bg-sage-wash text-sage",
};

export function Alert({
  className,
  tone = "info",
  ...props
}: React.HTMLAttributes<HTMLDivElement> & { tone?: Tone }) {
  return (
    <div
      role="status"
      className={cn(
        "rounded-2xl border p-4 text-sm leading-6",
        toneClasses[tone],
        className,
      )}
      {...props}
    />
  );
}

export function AlertTitle({
  className,
  ...props
}: React.HTMLAttributes<HTMLParagraphElement>) {
  return <p className={cn("font-semibold", className)} {...props} />;
}

export function AlertDescription({
  className,
  ...props
}: React.HTMLAttributes<HTMLParagraphElement>) {
  return <p className={cn("mt-1", className)} {...props} />;
}
