"use client";

import { motion } from "framer-motion";
import clsx from "clsx";
import type { RemoveDuplicatesState } from "@/lib/topics/remove-duplicates-sorted-array/types";

export function RemoveDuplicatesVisualizer({ state }: { state: RemoveDuplicatesState | null }) {
  if (!state || state.array.length === 0) {
    return (
      <div className="flex h-40 items-center justify-center rounded-xl border border-dashed border-border-subtle text-sm text-text-muted">
        Enter a sorted array with duplicates.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {state.array.map((v, i) => {
          const isSlow = state.slow === i;
          const isFast = state.fast === i;
          const isFinalRegion = state.newLength !== null && i < state.newLength;
          const isStale = state.newLength !== null && i >= state.newLength;
          let style = "border-border-subtle bg-bg-surface text-text-primary";
          if (isFinalRegion) style = "border-accent-green bg-accent-green/20 text-text-primary";
          if (isStale) style = "border-border-subtle/40 bg-transparent text-text-muted opacity-40";
          if (isSlow && !isFinalRegion && !isStale) style = "border-accent-cyan bg-accent-cyan/20 text-text-primary shadow-[0_0_10px_rgba(34,211,238,0.5)]";
          if (isFast) style = "border-brand bg-brand/20 text-text-primary shadow-[0_0_10px_rgba(244,88,31,0.5)]";
          return (
            <motion.div key={i} layout className="flex flex-col items-center gap-1">
              <div className={clsx("flex h-11 w-11 items-center justify-center rounded-lg border-2 font-mono text-sm font-bold", style)}>
                {v}
              </div>
              <span className="text-[10px] font-semibold text-text-muted">
                {isSlow && "slow"}
                {isFast && "fast"}
              </span>
            </motion.div>
          );
        })}
      </div>
      {state.newLength !== null && (
        <div className="rounded-lg border border-accent-green/40 bg-accent-green/10 px-3 py-2 text-sm text-text-primary">
          New length: <strong className="font-mono text-accent-green">{state.newLength}</strong>
        </div>
      )}
    </div>
  );
}
