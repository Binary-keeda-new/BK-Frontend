"use client";

import { type ButtonHTMLAttributes } from "react";
import Link from "next/link";
import { cn } from "@/features/visualizer/lib/utils";

type Variant = "primary" | "secondary" | "ghost";

const variantClass: Record<Variant, string> = {
  primary: "bg-text text-bg hover:bg-white font-semibold",
  secondary: "bg-surface-2 text-text border border-border hover:border-border-soft",
  ghost: "bg-transparent text-accent border border-accent/60 hover:bg-accent-soft",
};

export function Button({
  variant = "primary",
  className,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
  return (
    <button
      className={cn(
        "rounded-lg px-4 py-2 text-sm transition-colors disabled:opacity-40 disabled:cursor-not-allowed",
        variantClass[variant],
        className
      )}
      {...props}
    />
  );
}

export function LinkButton({
  href,
  variant = "primary",
  className,
  children,
}: {
  href: string;
  variant?: Variant;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "inline-flex items-center justify-center rounded-lg px-4 py-2 text-sm transition-colors",
        variantClass[variant],
        className
      )}
    >
      {children}
    </Link>
  );
}
