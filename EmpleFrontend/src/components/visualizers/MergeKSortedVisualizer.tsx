"use client";

import { motion, AnimatePresence } from "framer-motion";
import clsx from "clsx";
import type { MergeKSortedState } from "@/lib/topics/merge-k-sorted-arrays/types";

const KIND_STYLES: Record<MergeKSortedState["highlightKind"], string> = {
  none: "border-border-subtle bg-bg-surface",
  active: "border-accent-cyan bg-accent-cyan/20 shadow-[0_0_10px_rgba(34,211,238,0.5)]",
  compare: "border-accent-purple bg-accent-purple/20",
  swap: "border-brand bg-brand/20 shadow-[0_0_10px_rgba(244,88,31,0.5)]",
  new: "border-accent-green bg-accent-green/25 shadow-[0_0_10px_rgba(34,197,94,0.6)]",
  removed: "border-accent-red bg-accent-red/20",
};

export function MergeKSortedVisualizer({ state }: { state: MergeKSortedState | null }) {
  if (!state || state.arrays.length === 0) {
    return (
      <div className="flex h-40 items-center justify-center rounded-xl border border-dashed border-border-subtle text-sm text-text-muted">
        Enter sorted arrays and run the merge.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <div className="text-xs font-semibold text-text-muted">Source arrays</div>
        {state.arrays.map((arr, ai) => (
          <div key={ai} className="flex items-center gap-2">
            <span className="w-14 shrink-0 text-[10px] font-semibold text-text-muted">array {ai}</span>
            <div className="flex flex-wrap gap-1.5">
              {arr.map((v, ei) => {
                const inHeap = state.heap.some((h) => h.arrayIndex === ai && h.elementIndex === ei);
                return (
                  <div
                    key={ei}
                    className={clsx(
                      "flex h-9 w-9 items-center justify-center rounded-md border-2 font-mono text-xs font-bold",
                      inHeap ? "border-accent-cyan bg-accent-cyan/20 text-text-primary" : "border-border-subtle bg-bg-surface text-text-secondary"
                    )}
                  >
                    {v}
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      <div>
        <div className="mb-1.5 text-xs font-semibold text-text-muted">Min-heap</div>
        <div className="flex flex-wrap gap-2">
          <AnimatePresence initial={false}>
            {state.heap.length === 0 && <span className="text-xs text-text-muted">empty</span>}
            {state.heap.map((entry, i) => {
              const highlighted = state.highlightHeapIndices.includes(i);
              return (
                <motion.div
                  key={`${entry.arrayIndex}-${entry.elementIndex}`}
                  layout
                  initial={{ opacity: 0, scale: 0.7 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.7 }}
                  className={clsx(
                    "rounded-lg border-2 px-2.5 py-1.5 font-mono text-xs font-bold text-text-primary",
                    highlighted ? KIND_STYLES[state.highlightKind] : KIND_STYLES.none
                  )}
                >
                  {entry.value} <span className="text-text-muted">(arr {entry.arrayIndex})</span>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      </div>

      <div>
        <div className="mb-1.5 text-xs font-semibold text-text-muted">Merged output</div>
        <div className="flex flex-wrap gap-1.5">
          <AnimatePresence initial={false}>
            {state.merged.length === 0 && <span className="text-xs text-text-muted">empty</span>}
            {state.merged.map((v, i) => (
              <motion.div
                key={i}
                layout
                initial={{ opacity: 0, scale: 0.7 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex h-9 w-9 items-center justify-center rounded-md border-2 border-accent-green bg-accent-green/20 font-mono text-xs font-bold text-text-primary"
              >
                {v}
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
