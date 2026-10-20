"use client";

import { motion } from "framer-motion";
import clsx from "clsx";
import type { SingleElementState } from "@/lib/topics/single-element-sorted-array/types";

export function SingleElementVisualizer({ state }: { state: SingleElementState | null }) {
  if (!state) {
    return (
      <div className="flex h-40 items-center justify-center rounded-xl border border-dashed border-border-subtle text-sm text-text-muted">
        Enter a sorted array to begin.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        {state.array.map((value, i) => {
          const inRange = i >= state.left && i <= state.right;
          const isMid = state.mid === i || state.mid === i - 1;
          const isFound = state.foundIndex === i;
          return (
            <motion.div key={i} layout className="flex flex-col items-center gap-1">
              <div
                className={clsx(
                  "flex h-12 w-12 items-center justify-center rounded-lg border-2 font-mono text-sm font-bold sm:h-14 sm:w-14",
                  isFound
                    ? "border-accent-green bg-accent-green/25 text-text-primary shadow-[0_0_14px_rgba(34,197,94,0.6)]"
                    : isMid
                    ? "border-brand bg-brand/20 text-text-primary shadow-[0_0_12px_rgba(244,88,31,0.5)]"
                    : inRange
                    ? "border-border-subtle bg-bg-surface text-text-primary"
                    : "border-border-subtle/40 bg-transparent text-text-muted opacity-40"
                )}
              >
                {value}
              </div>
              <span className="text-[10px] font-semibold text-text-muted">{i}</span>
            </motion.div>
          );
        })}
      </div>
      <div className="flex flex-wrap gap-4 text-xs text-text-secondary">
        <span>
          Window: <strong className="text-text-primary">[{state.left}, {state.right}]</strong>
        </span>
        {state.foundIndex !== null && (
          <span className="font-semibold text-accent-green">Single element found at index {state.foundIndex}</span>
        )}
      </div>
      <div className="flex flex-wrap gap-3 border-t border-border-subtle pt-3 text-[11px] text-text-muted">
        <span className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded border-2 border-brand bg-brand/20" /> Checked pair
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded border-2 border-border-subtle bg-bg-surface" /> In window
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded border-2 border-border-subtle/40 opacity-40" /> Eliminated
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded border-2 border-accent-green bg-accent-green/25" /> Found
        </span>
      </div>
    </div>
  );
}
