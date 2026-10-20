"use client";

import { motion } from "framer-motion";
import clsx from "clsx";

export type CellHighlight = "none" | "active" | "new" | "removed" | "swap-a" | "swap-b";

interface MatrixGridVisualizerProps {
  matrix: number[][];
  highlightKind: CellHighlight;
  highlightCells: [number, number][];
}

const STYLES: Record<CellHighlight, string> = {
  none: "border-border-subtle bg-bg-surface text-text-primary",
  active: "border-brand bg-brand/20 text-text-primary shadow-[0_0_10px_rgba(244,88,31,0.5)]",
  new: "border-accent-green bg-accent-green/25 text-text-primary shadow-[0_0_12px_rgba(34,197,94,0.6)]",
  removed: "border-accent-red bg-accent-red/20 text-text-primary",
  "swap-a": "border-accent-cyan bg-accent-cyan/20 text-text-primary shadow-[0_0_10px_rgba(34,211,238,0.5)]",
  "swap-b": "border-accent-pink bg-accent-pink/20 text-text-primary shadow-[0_0_10px_rgba(236,72,153,0.5)]",
};

export function MatrixGridVisualizer({ matrix, highlightKind, highlightCells }: MatrixGridVisualizerProps) {
  if (matrix.length === 0) {
    return (
      <div className="flex h-40 items-center justify-center rounded-xl border border-dashed border-border-subtle text-sm text-text-muted">
        Enter a matrix to begin.
      </div>
    );
  }

  const isHighlighted = (r: number, c: number) => highlightCells.some(([hr, hc]) => hr === r && hc === c);

  return (
    <div className="inline-flex flex-col gap-1.5 overflow-x-auto">
      {matrix.map((row, r) => (
        <div key={r} className="flex gap-1.5">
          {row.map((v, c) => (
            <motion.div
              key={c}
              layout
              className={clsx(
                "flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border-2 font-mono text-sm font-bold",
                isHighlighted(r, c) ? STYLES[highlightKind] : STYLES.none
              )}
            >
              {v}
            </motion.div>
          ))}
        </div>
      ))}
    </div>
  );
}
