"use client";

import { motion } from "framer-motion";
import clsx from "clsx";
import type { LoopState } from "@/lib/topics/loops/types";

export function LoopVisualizer({ state }: { state: LoopState | null }) {
  if (!state || state.array.length === 0) {
    return (
      <div className="flex h-40 items-center justify-center rounded-xl border border-dashed border-border-subtle text-sm text-text-muted">
        Enter an array and run the loop.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {state.array.map((v, i) => {
          const isCurrent = state.index === i;
          const isDone = state.index !== null ? i < state.index : state.iterationCount >= state.array.length;
          let colorClass = "border-border-subtle bg-bg-surface";
          if (isDone) colorClass = "border-accent-green bg-accent-green/20";
          if (isCurrent) colorClass = "border-accent-cyan bg-accent-cyan/20 shadow-[0_0_12px_rgba(34,211,238,0.5)]";
          return (
            <motion.div key={i} layout className="flex flex-col items-center gap-1">
              <div className={clsx("flex h-12 w-12 items-center justify-center rounded-lg border-2 font-mono text-sm font-bold text-text-primary", colorClass)}>
                {v}
              </div>
              <span className="text-[10px] font-semibold text-text-muted">i={i}</span>
            </motion.div>
          );
        })}
      </div>

      <div className="flex flex-wrap gap-4 text-xs text-text-secondary">
        <span>
          Iterations so far: <strong className="text-text-primary">{state.iterationCount}</strong>
        </span>
        <span>
          Running sum: <strong className="font-mono text-accent-cyan">{state.runningSum}</strong>
        </span>
      </div>

      <div className="flex flex-wrap gap-3 border-t border-border-subtle pt-3 text-[11px] text-text-muted">
        <LegendItem color="border-accent-cyan bg-accent-cyan/20" label="Current iteration" />
        <LegendItem color="border-accent-green bg-accent-green/20" label="Already processed" />
        <LegendItem color="border-border-subtle bg-bg-surface" label="Not yet visited" />
      </div>
    </div>
  );
}

function LegendItem({ color, label }: { color: string; label: string }) {
  return (
    <span className="flex items-center gap-1.5">
      <span className={clsx("h-3 w-3 rounded border-2", color)} />
      {label}
    </span>
  );
}
