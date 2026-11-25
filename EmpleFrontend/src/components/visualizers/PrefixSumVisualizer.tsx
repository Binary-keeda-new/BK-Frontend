"use client";

import { motion } from "framer-motion";
import clsx from "clsx";
import type { PrefixSumState } from "@/lib/topics/prefix-sum/types";

export function PrefixSumVisualizer({ state }: { state: PrefixSumState | null }) {
  if (!state || state.array.length === 0) {
    return (
      <div className="flex h-40 items-center justify-center rounded-xl border border-dashed border-border-subtle text-sm text-text-muted">
        Enter an array to begin.
      </div>
    );
  }

  const inRange = (i: number) => state.queryRange !== null && i >= state.queryRange[0] && i <= state.queryRange[1];
  // While building (no query range active yet), activeIndex marks the
  // element just folded into the running sum — everything up to it has
  // already been included.
  const isBuilding = state.queryRange === null && state.activeIndex !== null;
  const isIncludedSoFar = (i: number) => isBuilding && i <= (state.activeIndex as number);
  const isJustAdded = (i: number) => isBuilding && i === state.activeIndex;

  return (
    <div className="space-y-4">
      <div>
        <div className="mb-1 text-xs font-semibold text-text-muted">Original array</div>
        <div className="flex flex-wrap gap-2">
          {state.array.map((v, i) => (
            <motion.div
              key={i}
              layout
              animate={isJustAdded(i) ? { scale: [0.75, 1.1, 1] } : { scale: 1 }}
              transition={{ duration: 0.4, ease: "easeOut" }}
              className={clsx(
                "flex h-11 w-11 items-center justify-center rounded-lg border-2 font-mono text-sm font-bold transition-colors duration-300",
                isJustAdded(i)
                  ? "border-accent-green bg-accent-green/25 shadow-[0_0_12px_rgba(34,197,94,0.5)]"
                  : inRange(i)
                  ? "border-accent-purple bg-accent-purple/20"
                  : isIncludedSoFar(i)
                  ? "border-accent-cyan/60 bg-accent-cyan/10"
                  : "border-border-subtle bg-bg-surface"
              )}
            >
              {v}
            </motion.div>
          ))}
        </div>
        {isBuilding && (
          <div className="mt-1.5 text-[11px] text-text-muted">
            Included in the running sum so far: indices [0, {state.activeIndex}]
            {typeof state.activeIndex === "number" && (
              <span className="text-accent-green"> — index {state.activeIndex} just added</span>
            )}
          </div>
        )}
      </div>

      <div>
        <div className="mb-1 text-xs font-semibold text-text-muted">Prefix sum array</div>
        <div className="flex flex-wrap gap-2">
          {state.array.map((_, i) => {
            const built = i < state.prefix.length;
            const active = state.activeIndex === i;
            return (
              <motion.div
                key={i}
                layout
                className={clsx(
                  "flex h-11 w-11 items-center justify-center rounded-lg border-2 font-mono text-sm font-bold",
                  !built
                    ? "border-dashed border-border-subtle/60 text-text-muted"
                    : active
                    ? "border-accent-cyan bg-accent-cyan/20 shadow-[0_0_12px_rgba(34,211,238,0.5)]"
                    : inRange(i)
                    ? "border-accent-purple bg-accent-purple/20"
                    : "border-accent-green/50 bg-accent-green/10"
                )}
              >
                {built ? state.prefix[i] : ""}
              </motion.div>
            );
          })}
        </div>
      </div>

      {state.queryResult !== null && (
        <div className="rounded-lg bg-bg-panel px-3 py-2 text-sm text-text-secondary">
          Range sum [{state.queryRange?.[0]}, {state.queryRange?.[1]}] ={" "}
          <strong className="font-mono text-accent-cyan">{state.queryResult}</strong>
        </div>
      )}
    </div>
  );
}
