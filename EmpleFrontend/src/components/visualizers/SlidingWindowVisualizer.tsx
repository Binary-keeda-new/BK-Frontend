"use client";

import { motion } from "framer-motion";
import clsx from "clsx";
import type { SlidingWindowState } from "@/lib/topics/sliding-window/types";

export function SlidingWindowVisualizer({ state }: { state: SlidingWindowState | null }) {
  if (!state || state.array.length === 0) {
    return (
      <div className="flex h-40 items-center justify-center rounded-xl border border-dashed border-border-subtle text-sm text-text-muted">
        Enter an array and a window size.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end gap-2">
        {state.array.map((v, i) => {
          const inWindow = i >= state.windowStart && i <= state.windowEnd;
          const isRemoved = state.removedIndex === i;
          const isAdded = state.addedIndex === i;
          return (
            <motion.div key={i} layout className="flex flex-col items-center gap-1">
              <motion.div
                animate={isAdded ? { scale: [0.7, 1.08, 1] } : isRemoved ? { scale: [1, 0.85, 1] } : { scale: 1 }}
                transition={{ duration: 0.4, ease: "easeOut" }}
                className={clsx(
                  "flex h-12 w-12 items-center justify-center rounded-lg border-2 font-mono text-sm font-bold transition-colors duration-300 sm:h-14 sm:w-14",
                  isRemoved
                    ? "border-accent-red bg-accent-red/20 text-text-primary shadow-[0_0_12px_rgba(239,68,68,0.5)]"
                    : isAdded
                      ? "border-accent-green bg-accent-green/20 text-text-primary shadow-[0_0_12px_rgba(34,197,94,0.5)]"
                      : inWindow
                        ? "border-accent-cyan bg-accent-cyan/20 text-text-primary shadow-[0_0_12px_rgba(34,211,238,0.5)]"
                        : "border-border-subtle bg-bg-surface text-text-primary opacity-60"
                )}
              >
                {v}
              </motion.div>
              <span
                className={clsx(
                  "text-[10px] font-semibold transition-colors",
                  isRemoved ? "text-accent-red" : isAdded ? "text-accent-green" : "text-text-muted"
                )}
              >
                {i}
                {isRemoved && " ✕"}
                {isAdded && " +"}
              </span>
            </motion.div>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center gap-4 text-xs">
        {state.removedIndex !== null && (
          <span className="flex items-center gap-1.5 text-accent-red">
            <span className="h-2.5 w-2.5 rounded-sm border-2 border-accent-red bg-accent-red/20" /> Removed index{" "}
            {state.removedIndex}
          </span>
        )}
        {state.addedIndex !== null && (
          <span className="flex items-center gap-1.5 text-accent-green">
            <span className="h-2.5 w-2.5 rounded-sm border-2 border-accent-green bg-accent-green/20" /> Added index{" "}
            {state.addedIndex}
          </span>
        )}
      </div>

      <div className="rounded-lg bg-bg-panel px-3 py-2 text-sm text-text-secondary">
        Current window sum: <strong className="font-mono text-accent-cyan">{state.windowSum}</strong>
      </div>

      {state.sums.length > 0 && (
        <div>
          <div className="mb-1 text-xs font-semibold text-text-muted">Window sums so far</div>
          <div className="flex flex-wrap gap-2">
            {state.sums.map((s, i) => (
              <span key={i} className="rounded-full bg-bg-surface px-3 py-1 text-xs font-mono text-accent-green">
                {s}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
