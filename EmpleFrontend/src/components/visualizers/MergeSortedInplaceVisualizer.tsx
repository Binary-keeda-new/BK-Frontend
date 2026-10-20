"use client";

import { motion } from "framer-motion";
import clsx from "clsx";
import type { MergeSortedInplaceState } from "@/lib/topics/merge-sorted-arrays-inplace/types";

export function MergeSortedInplaceVisualizer({ state }: { state: MergeSortedInplaceState | null }) {
  if (!state) {
    return (
      <div className="flex h-40 items-center justify-center rounded-xl border border-dashed border-border-subtle text-sm text-text-muted">
        Enter two sorted arrays to begin.
      </div>
    );
  }

  function renderRow(label: string, values: number[], offset: number) {
    return (
      <div>
        <div className="mb-1 text-xs font-semibold text-text-muted">{label}</div>
        <div className="flex flex-wrap gap-2">
          {values.map((v, idx) => {
            const combinedIndex = offset + idx;
            const isI = state!.i === combinedIndex;
            const isJ = state!.j === combinedIndex;
            const active = isI || isJ;
            return (
              <motion.div
                key={idx}
                layout
                className={clsx(
                  "flex h-11 w-11 items-center justify-center rounded-lg border-2 font-mono text-sm font-bold",
                  active
                    ? state!.swapped
                      ? "border-accent-orange bg-accent-orange/20 text-text-primary shadow-[0_0_10px_rgba(249,115,22,0.5)]"
                      : "border-brand bg-brand/20 text-text-primary shadow-[0_0_10px_rgba(244,88,31,0.5)]"
                    : "border-border-subtle bg-bg-surface text-text-primary"
                )}
              >
                {v}
              </motion.div>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {renderRow("arr1", state.arr1, 0)}
      {renderRow("arr2", state.arr2, state.arr1.length)}
      {state.gap !== null && (
        <div className="rounded-lg bg-bg-panel px-3 py-2 text-xs text-text-secondary">
          Current gap: <strong className="font-mono text-brand">{state.gap}</strong>
        </div>
      )}
    </div>
  );
}
