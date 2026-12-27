"use client";

import { type ReactNode } from "react";
import { cn } from "@/features/visualizer/lib/utils";

export function Pill({
  children,
  active,
  onClick,
  className,
}: {
  children: ReactNode;
  active?: boolean;
  onClick?: () => void;
  className?: string;
}) {
  const Tag = onClick ? "button" : "span";
  return (
    <Tag
      onClick={onClick}
      className={cn("pill", active && "pill-active", onClick && "cursor-pointer transition-colors", className)}
    >
      {children}
    </Tag>
  );
}
