import * as React from "react";
import { cn } from "@/lib/utils";

export function Avatar({
  className,
  initials,
  imageUrl,
  alt,
  ...props
}: React.HTMLAttributes<HTMLDivElement> & {
  initials?: string;
  imageUrl?: string | null;
  alt?: string;
}) {
  return (
    <div
      role={imageUrl ? "img" : undefined}
      aria-label={imageUrl ? alt ?? "Profile photo" : undefined}
      className={cn(
        "flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white bg-rose-pale text-sm font-semibold uppercase text-rose-deep ring-1 ring-line",
        className,
      )}
      aria-hidden={imageUrl ? undefined : "true"}
      style={
        imageUrl
          ? {
              backgroundImage: `url("${imageUrl.replace(/["\\]/g, "")}")`,
              backgroundSize: "cover",
              backgroundPosition: "center",
              backgroundRepeat: "no-repeat",
            }
          : undefined
      }
      {...props}
    >
      {imageUrl ? null : initials ?? "?"}
    </div>
  );
}
