"use client";

import { motion } from "framer-motion";
import clsx from "clsx";
import type { Sort012State } from "@/lib/topics/sort-012/types";

const VALUE_COLOR: Record<number, string> = {
  0: "border-accent-cyan bg-accent-cyan/15",
  1: "border-accent-purple bg-accent-purple/15",
  2: "border-accent-pink bg-accent-pink/15",
};

export function Sort012Visualizer({ state }: { state: Sort012State | null }) {
  if (!state || state.array.length === 0) {
    return (
      <div className="flex h-40 items-center justify-center rounded-xl border border-dashed border-border-subtle text-sm text-text-muted">
        Enter an array of only 0s, 1s, and 2s.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {state.array.map((v, i) => {
          const isMid = state.mid === i;
          return (
            <motion.div key={i} layout className="flex flex-col items-center gap-1">
              <div
                className={clsx(
                  "flex h-11 w-11 items-center justify-center rounded-lg border-2 font-mono text-sm font-bold text-text-primary",
                  isMid ? "border-brand bg-brand/20 shadow-[0_0_10px_rgba(244,88,31,0.5)]" : VALUE_COLOR[v] ?? "border-border-subtle bg-bg-surface"
                )}
              >
                {v}
              </div>
              <span className="text-[9px] font-semibold text-text-muted">
                {i === state.low && "low"}
                {isMid && " mid"}
                {i === state.high && " high"}
              </span>
            </motion.div>
          );
        })}
      </div>
      <div className="flex flex-wrap gap-4 text-xs text-text-secondary">
        <span>
          low: <strong className="font-mono text-accent-cyan">{state.low}</strong>
        </span>
        <span>
          mid: <strong className="font-mono text-brand">{state.mid ?? "—"}</strong>
        </span>
        <span>
          high: <strong className="font-mono text-accent-pink">{state.high}</strong>
        </span>
      </div>
    </div>
  );
}
