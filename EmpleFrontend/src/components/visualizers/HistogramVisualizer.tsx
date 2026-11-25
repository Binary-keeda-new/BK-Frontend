"use client";

import { motion } from "framer-motion";
import clsx from "clsx";
import type { HistogramState } from "@/lib/topics/largest-histogram-area/types";

export function HistogramVisualizer({ state }: { state: HistogramState | null }) {
  if (!state || state.heights.length === 0) {
    return (
      <div className="flex h-40 items-center justify-center rounded-xl border border-dashed border-border-subtle text-sm text-text-muted">
        Enter bar heights to find the largest rectangle.
      </div>
    );
  }

  const max = Math.max(...state.heights, 1);
  const stackIndices = new Set(state.stack.map((it) => it.index));
  const n = state.heights.length;

  const rectStyle =
    state.bestRange && state.bestHeight !== null
      ? {
          left: `${(state.bestRange[0] / n) * 100}%`,
          width: `${((state.bestRange[1] - state.bestRange[0] + 1) / n) * 100}%`,
          height: `${(state.bestHeight / max) * 100}%`,
        }
      : null;

  return (
    <div className="space-y-4">
      <div className="relative flex h-48 items-end gap-1 rounded-xl border border-border-subtle bg-bg-panel p-4">
        {rectStyle && (
          <motion.div
            layout
            className="pointer-events-none absolute bottom-4 z-10 rounded-sm border-2 border-dashed border-accent-green bg-accent-green/10"
            style={rectStyle}
          />
        )}
        {state.heights.map((h, i) => {
          const inBest = state.bestRange !== null && i >= state.bestRange[0] && i <= state.bestRange[1];
          const isCurrent = i === state.index;
          const onStack = stackIndices.has(i);

          let color = "bg-bg-surface border-border-subtle";
          if (onStack) color = "bg-accent-cyan/30 border-accent-cyan";
          if (isCurrent) color = "bg-brand/40 border-brand";
          if (inBest) color = "bg-accent-green/40 border-accent-green";

          return (
            <motion.div key={i} layout className="flex h-full flex-1 flex-col items-center justify-end gap-1">
              <span className="text-[10px] font-bold text-text-primary">{h}</span>
              <motion.div
                layout
                className={clsx("w-full rounded-t-md border-t-2", color)}
                style={{ height: `${(h / max) * 100}%`, minHeight: 4 }}
              />
              <span className="text-[9px] text-text-muted">{i}</span>
            </motion.div>
          );
        })}
      </div>

      <div className="flex flex-wrap gap-4 text-xs text-text-secondary">
        <span>
          Max area: <strong className="font-mono text-accent-green">{state.maxArea}</strong>
        </span>
        {state.bestRange && (
          <span>
            Range: <strong className="text-text-primary">[{state.bestRange[0]}, {state.bestRange[1]}]</strong> at height{" "}
            <strong className="text-text-primary">{state.bestHeight}</strong>
          </span>
        )}
      </div>

      <div className="flex flex-wrap gap-3 border-t border-border-subtle pt-3 text-[11px] text-text-muted">
        <LegendItem colorClass="border-accent-cyan bg-accent-cyan/30" label="On stack" />
        <LegendItem colorClass="border-brand bg-brand/40" label="Current bar" />
        <LegendItem colorClass="border-accent-green bg-accent-green/40" label="Bars within best rectangle" />
        <LegendItem colorClass="border-dashed border-accent-green bg-accent-green/10" label="Largest rectangle outline" />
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
