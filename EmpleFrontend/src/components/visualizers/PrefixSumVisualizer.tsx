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

  return (
    <div className="space-y-4">
      <div>
        <div className="mb-1 text-xs font-semibold text-text-muted">Original array</div>
        <div className="flex flex-wrap gap-2">
          {state.array.map((v, i) => (
            <motion.div
              key={i}
              layout
              className={clsx(
                "flex h-11 w-11 items-center justify-center rounded-lg border-2 font-mono text-sm font-bold",
                inRange(i) ? "border-accent-purple bg-accent-purple/20" : "border-border-subtle bg-bg-surface"
              )}
            >
              {v}
            </motion.div>
          ))}
        </div>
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
