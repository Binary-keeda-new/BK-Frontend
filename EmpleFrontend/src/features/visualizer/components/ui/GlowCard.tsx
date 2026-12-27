import { type ReactNode } from "react";
import { cn } from "@/features/visualizer/lib/utils";

export function GlowCard({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("glow-card", className)}>
      <div className="glow-card-inner p-8 flex flex-col">{children}</div>
    </div>
  );
}
