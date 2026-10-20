"use client";

import { motion } from "framer-motion";
import clsx from "clsx";
import type { KadaneState } from "@/lib/topics/kadane/types";

export function KadaneVisualizer({ state }: { state: KadaneState | null }) {
  if (!state || state.array.length === 0) {
    return (
      <div className="flex h-40 items-center justify-center rounded-xl border border-dashed border-border-subtle text-sm text-text-muted">
        Enter an array (positive and negative numbers allowed).
      </div>
    );
  }

  const max = Math.max(...state.array.map(Math.abs), 1);

  return (
    <div className="space-y-4">
      <div className="flex h-44 items-center gap-1.5 rounded-xl border border-border-subtle bg-bg-panel p-4">
        {state.array.map((v, i) => {
          const inCurrent = i >= state.currentStart && i <= state.currentEnd;
          const inBest = i >= state.bestStart && i <= state.bestEnd;
          const isActive = state.activeIndex === i;
          let colorClass = "bg-accent-blue/50";
          if (inBest) colorClass = "bg-accent-green";
          else if (inCurrent) colorClass = "bg-accent-cyan";
          if (isActive) colorClass = state.decision === "restart" ? "bg-accent-orange" : colorClass;

          const heightPct = (Math.abs(v) / max) * 45;
          return (
            <motion.div key={i} layout className="flex flex-1 flex-col items-center justify-center gap-0.5">
              <span className="text-[10px] font-bold text-text-primary">{v}</span>
              <div className="relative flex h-full w-full flex-col items-center justify-center">
                <motion.div
                  layout
                  className={clsx("w-full rounded-sm", colorClass)}
                  style={{ height: `${Math.max(heightPct, 4)}%`, marginTop: v >= 0 ? "auto" : 0, marginBottom: v < 0 ? "auto" : 0 }}
                />
              </div>
              <span className="text-[9px] text-text-muted">{i}</span>
            </motion.div>
          );
        })}
      </div>

      <div className="flex flex-wrap gap-4 text-xs text-text-secondary">
        <span>
          Current sum: <strong className="font-mono text-accent-cyan">{state.currentSum}</strong> [{state.currentStart}, {state.currentEnd}]
        </span>
        <span>
          Best sum: <strong className="font-mono text-accent-green">{state.bestSum}</strong> [{state.bestStart}, {state.bestEnd}]
        </span>
      </div>

      <div className="flex flex-wrap gap-3 border-t border-border-subtle pt-3 text-[11px] text-text-muted">
        <LegendItem color="bg-accent-cyan" label="Current subarray" />
        <LegendItem color="bg-accent-green" label="Best subarray" />
        <LegendItem color="bg-accent-orange" label="Restart point" />
      </div>
    </div>
  );
}

function LegendItem({ color, label }: { color: string; label: string }) {
  return (
    <span className="flex items-center gap-1.5">
      <span className={clsx("h-3 w-3 rounded", color)} />
      {label}
    </span>
  );
}
