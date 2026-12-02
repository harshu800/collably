"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

type Variant = "primary" | "secondary" | "ghost" | "destructive" | "outline";
type Size = "sm" | "md" | "lg";

const variantClasses: Record<Variant, string> = {
  primary:
    "bg-rose-deep text-white hover:bg-[#a44754] focus-visible:ring-rose-deep active:scale-[0.98]",
  secondary:
    "bg-sage text-white hover:bg-[#243D2F] focus-visible:ring-sage active:scale-[0.98]",
  ghost:
    "bg-transparent text-ink hover:bg-cream-deep focus-visible:ring-rose-deep",
  destructive:
    "bg-[#9E3946] text-white hover:bg-[#832F3A] focus-visible:ring-[#9E3946]",
  outline:
    "border border-line bg-white text-ink-soft hover:border-rose hover:bg-rose-wash focus-visible:ring-rose-deep",
};

const sizeClasses: Record<Size, string> = {
  sm: "min-h-11 px-3.5 text-sm",
  md: "min-h-11 px-4 text-sm",
  lg: "min-h-12 px-5 text-base",
};

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  function Button(
    { className, variant = "primary", size = "md", type = "button", ...props },
    ref,
  ) {
    return (
      <button
        ref={ref}
        type={type}
        className={cn(
          "inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition duration-180 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50",
          variantClasses[variant],
          sizeClasses[size],
          className,
        )}
        {...props}
      />
    );
  },
);
