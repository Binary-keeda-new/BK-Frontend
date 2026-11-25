"use client";

import { motion } from "framer-motion";
import clsx from "clsx";
import type { TrappingRainWaterState } from "@/lib/topics/trapping-rain-water/types";

export function TrappingRainWaterVisualizer({ state }: { state: TrappingRainWaterState | null }) {
  if (!state || state.heights.length === 0) {
    return (
      <div className="flex h-40 items-center justify-center rounded-xl border border-dashed border-border-subtle text-sm text-text-muted">
        Enter a row of bar heights.
      </div>
    );
  }

  const max = Math.max(...state.heights, ...state.trappedAt.map((w, i) => w + state.heights[i]), 1);

  return (
    <div className="space-y-4">
      <div className="flex h-80 items-end gap-1 rounded-xl border border-border-subtle bg-bg-panel p-4">
        {state.heights.map((h, i) => {
          const water = state.trappedAt[i] ?? 0;
          const isPointer = state.left === i || state.right === i;
          return (
            <motion.div key={i} layout className="flex h-full flex-1 flex-col items-center justify-end gap-0.5">
              <span className="text-[9px] font-bold text-text-muted">{water > 0 ? `+${water}` : ""}</span>
              {water > 0 && (
                <motion.div
                  layout
                  className="w-full bg-accent-cyan/50"
                  style={{ height: `${(water / max) * 100}%`, minHeight: water > 0 ? 4 : 0 }}
                />
              )}
              <motion.div
                layout
                className={clsx("w-full rounded-t-sm", isPointer ? "bg-brand" : "bg-bg-surface border border-border-subtle")}
                style={{ height: `${(h / max) * 100}%`, minHeight: 4 }}
              />
              <span className="text-[9px] text-text-muted">{h}</span>
            </motion.div>
          );
        })}
      </div>
      <div className="flex flex-wrap gap-4 text-xs text-text-secondary">
        <span>
          leftMax: <strong className="font-mono text-text-primary">{state.leftMax}</strong>
        </span>
        <span>
          rightMax: <strong className="font-mono text-text-primary">{state.rightMax}</strong>
        </span>
        <span>
          Total trapped: <strong className="font-mono text-accent-cyan">{state.totalTrapped}</strong>
        </span>
      </div>
    </div>
  );
}
