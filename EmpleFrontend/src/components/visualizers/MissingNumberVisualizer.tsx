"use client";

import { motion } from "framer-motion";
import clsx from "clsx";
import type { MissingNumberState } from "@/lib/topics/missing-number/types";

export function MissingNumberVisualizer({ state }: { state: MissingNumberState | null }) {
  if (!state || state.array.length === 0) {
    return (
      <div className="flex h-40 items-center justify-center rounded-xl border border-dashed border-border-subtle text-sm text-text-muted">
        Enter an array of 1..n with one number missing.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {state.array.map((v, i) => (
          <motion.div
            key={i}
            layout
            className={clsx(
              "flex h-11 w-11 items-center justify-center rounded-lg border-2 font-mono text-sm font-bold",
              state.scanIndex === i
                ? "border-brand bg-brand/20 text-text-primary shadow-[0_0_10px_rgba(244,88,31,0.5)]"
                : state.scanIndex !== null && i < state.scanIndex
                ? "border-accent-green bg-accent-green/15 text-text-primary"
                : "border-border-subtle bg-bg-surface text-text-primary"
            )}
          >
            {v}
          </motion.div>
        ))}
      </div>

      <div className="flex flex-wrap gap-4 text-xs text-text-secondary">
        <span>
          Expected sum: <strong className="font-mono text-text-primary">{state.expectedSum}</strong>
        </span>
        <span>
          Actual sum so far: <strong className="font-mono text-brand">{state.actualSum}</strong>
        </span>
      </div>

      {state.missing !== null && (
        <div className="rounded-lg border border-accent-green/40 bg-accent-green/10 px-3 py-2 text-sm text-text-primary">
          Missing number: <strong className="font-mono text-accent-green">{state.missing}</strong>
        </div>
      )}
    </div>
  );
}
