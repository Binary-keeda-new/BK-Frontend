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
      <div className="flex flex-wrap items-end gap-2 rounded-xl border border-border-subtle bg-bg-panel p-4">
        {state.array.map((v, i) => {
          const inCurrent = i >= state.currentStart && i <= state.currentEnd;
          const inBest = i >= state.bestStart && i <= state.bestEnd;
          const isActive = state.activeIndex === i;
          const isRestart = isActive && state.decision === "restart";

          let boxClass = "border-border-subtle bg-bg-surface";
          if (inBest) boxClass = "border-accent-green bg-accent-green/20 shadow-[0_0_12px_rgba(34,197,94,0.5)]";
          else if (inCurrent) boxClass = "border-accent-cyan bg-accent-cyan/20 shadow-[0_0_12px_rgba(34,211,238,0.5)]";
          if (isRestart) boxClass = "border-accent-orange bg-accent-orange/25 shadow-[0_0_14px_rgba(249,115,22,0.6)]";
          else if (isActive) boxClass = clsx(boxClass, "ring-2 ring-offset-1 ring-offset-bg-panel ring-accent-pink/70");

          const heightPct = (Math.abs(v) / max) * 100;

          return (
            <motion.div key={i} layout className="flex flex-col items-center gap-1.5">
              <div className="flex h-10 w-10 items-end justify-center sm:h-12 sm:w-12">
                <div
                  className={clsx("w-full rounded-sm transition-colors duration-300", v >= 0 ? "bg-accent-cyan/25" : "bg-accent-red/25")}
                  style={{ height: `${Math.max(heightPct * 0.9, 8)}%` }}
                />
              </div>
              <motion.div
                layout
                animate={isActive ? { scale: [0.85, 1.1, 1] } : { scale: 1 }}
                transition={{ duration: 0.35, ease: "easeOut" }}
                className={clsx(
                  "flex h-11 w-11 items-center justify-center rounded-lg border-2 font-mono text-sm font-bold text-text-primary transition-colors duration-300 sm:h-12 sm:w-12",
                  boxClass
                )}
              >
                {v}
              </motion.div>
              <span className="text-[9px] font-semibold text-text-muted">
                {i}
                {isActive && (isRestart ? " ↺" : " →")}
              </span>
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
        <LegendItem colorClass="border-accent-cyan bg-accent-cyan/20" label="Current subarray" />
        <LegendItem colorClass="border-accent-green bg-accent-green/20" label="Best subarray" />
        <LegendItem colorClass="border-accent-orange bg-accent-orange/25" label="Restart point" />
        <LegendItem colorClass="border-border-subtle bg-bg-surface ring-2 ring-accent-pink/70" label="Currently examining" />
      </div>
    </div>
  );
}

function LegendItem({ colorClass, label }: { colorClass: string; label: string }) {
  return (
    <span className="flex items-center gap-1.5">
      <span className={clsx("h-3 w-3 rounded border-2", colorClass)} />
      {label}
    </span>
  );
}
