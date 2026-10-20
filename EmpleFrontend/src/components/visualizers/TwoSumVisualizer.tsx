"use client";

import { motion } from "framer-motion";
import clsx from "clsx";
import type { TwoSumState } from "@/lib/topics/two-sum/types";

export function TwoSumVisualizer({ state }: { state: TwoSumState | null }) {
  if (!state || state.array.length === 0) {
    return (
      <div className="flex h-40 items-center justify-center rounded-xl border border-dashed border-border-subtle text-sm text-text-muted">
        Enter an array and a target to begin.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {state.array.map((v, i) => {
          const isCurrent = state.currentIndex === i;
          const isFound = state.foundIndices?.includes(i) ?? false;
          return (
            <motion.div key={i} layout className="flex flex-col items-center gap-1">
              <div
                className={clsx(
                  "flex h-12 w-12 items-center justify-center rounded-lg border-2 font-mono text-base font-bold",
                  isFound
                    ? "border-accent-green bg-accent-green/25 text-text-primary shadow-[0_0_14px_rgba(34,197,94,0.6)]"
                    : isCurrent
                    ? "border-brand bg-brand/20 text-text-primary shadow-[0_0_12px_rgba(244,88,31,0.5)]"
                    : "border-border-subtle bg-bg-surface text-text-primary"
                )}
              >
                {v}
              </div>
              <span className="text-[10px] font-semibold text-text-muted">{i}</span>
            </motion.div>
          );
        })}
      </div>

      <div className="flex flex-wrap gap-4 text-xs text-text-secondary">
        <span>
          Target: <strong className="text-text-primary">{state.target}</strong>
        </span>
        {state.complement !== null && (
          <span>
            Need: <strong className="text-brand">{state.complement}</strong>
          </span>
        )}
      </div>

      <div>
        <div className="mb-1 text-xs font-semibold text-text-muted">Seen so far</div>
        <div className="flex flex-wrap gap-1.5">
          {state.seenValues.length === 0 && <span className="text-xs text-text-muted">(none)</span>}
          {state.seenValues.map((v, i) => (
            <span key={i} className="rounded-full bg-bg-surface px-2.5 py-1 text-xs font-mono text-text-secondary">
              {v}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
