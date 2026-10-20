"use client";

import { motion, AnimatePresence } from "framer-motion";
import clsx from "clsx";
import type { MedianState } from "@/lib/topics/median-two-sorted-arrays/types";

function Row({ label, values, activeIndex }: { label: string; values: number[]; activeIndex: number | null }) {
  return (
    <div>
      <div className="mb-1 text-xs font-semibold text-text-muted">{label}</div>
      <div className="flex flex-wrap gap-2">
        {values.length === 0 && <span className="text-xs text-text-muted">(empty)</span>}
        {values.map((v, i) => (
          <div
            key={i}
            className={clsx(
              "flex h-10 w-10 items-center justify-center rounded-lg border-2 font-mono text-sm font-bold",
              activeIndex === i
                ? "border-brand bg-brand/20 text-text-primary shadow-[0_0_10px_rgba(244,88,31,0.5)]"
                : "border-border-subtle bg-bg-surface text-text-primary"
            )}
          >
            {v}
          </div>
        ))}
      </div>
    </div>
  );
}

export function MedianVisualizer({ state }: { state: MedianState | null }) {
  if (!state) {
    return (
      <div className="flex h-40 items-center justify-center rounded-xl border border-dashed border-border-subtle text-sm text-text-muted">
        Enter two sorted arrays to begin.
      </div>
    );
  }

  const n = state.merged.length;
  const midLow = n % 2 === 1 ? (n - 1) / 2 : n / 2 - 1;
  const midHigh = n % 2 === 1 ? (n - 1) / 2 : n / 2;

  return (
    <div className="space-y-4">
      <Row label="Array 1" values={state.array1} activeIndex={state.i} />
      <Row label="Array 2" values={state.array2} activeIndex={state.j} />
      <div>
        <div className="mb-1 text-xs font-semibold text-text-muted">Merged so far</div>
        <div className="flex flex-wrap gap-2">
          <AnimatePresence initial={false}>
            {state.merged.map((v, i) => {
              const isMedianCell = state.median !== null && (i === midLow || i === midHigh);
              return (
                <motion.div
                  key={i}
                  layout
                  initial={{ opacity: 0, scale: 0.7 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ type: "spring", stiffness: 300, damping: 24 }}
                  className={clsx(
                    "flex h-10 w-10 items-center justify-center rounded-lg border-2 font-mono text-sm font-bold",
                    isMedianCell
                      ? "border-accent-green bg-accent-green/25 text-text-primary shadow-[0_0_12px_rgba(34,197,94,0.6)]"
                      : "border-border-subtle bg-bg-surface text-text-primary"
                  )}
                >
                  {v}
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      </div>
      {state.median !== null && (
        <div className="rounded-lg bg-bg-panel px-3 py-2 text-sm text-text-secondary">
          Median = <strong className="font-mono text-accent-green">{state.median}</strong>
        </div>
      )}
    </div>
  );
}
