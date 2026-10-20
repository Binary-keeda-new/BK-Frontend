"use client";

import { motion } from "framer-motion";
import clsx from "clsx";
import type { MergeIntervalsState } from "@/lib/topics/merge-intervals/types";

export function MergeIntervalsVisualizer({ state }: { state: MergeIntervalsState | null }) {
  if (!state || state.sorted.length === 0) {
    return (
      <div className="flex h-40 items-center justify-center rounded-xl border border-dashed border-border-subtle text-sm text-text-muted">
        Enter a list of intervals to begin.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div>
        <div className="mb-1 text-xs font-semibold text-text-muted">Sorted intervals</div>
        <div className="flex flex-wrap gap-2">
          {state.sorted.map((iv, i) => (
            <motion.div
              key={i}
              layout
              className={clsx(
                "rounded-lg border-2 px-3 py-2 font-mono text-sm font-bold",
                state.currentIndex === i
                  ? "border-brand bg-brand/20 text-text-primary shadow-[0_0_12px_rgba(244,88,31,0.5)]"
                  : "border-border-subtle bg-bg-surface text-text-primary"
              )}
            >
              ({iv[0]}, {iv[1]})
            </motion.div>
          ))}
        </div>
      </div>

      <div>
        <div className="mb-1 text-xs font-semibold text-text-muted">Merged result</div>
        <div className="flex flex-wrap gap-2">
          {state.merged.length === 0 && <span className="text-xs text-text-muted">(none yet)</span>}
          {state.merged.map((iv, i) => (
            <motion.div
              key={i}
              layout
              className="rounded-lg border-2 border-accent-green bg-accent-green/20 px-3 py-2 font-mono text-sm font-bold text-text-primary shadow-[0_0_12px_rgba(34,197,94,0.5)]"
            >
              ({iv[0]}, {iv[1]})
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
