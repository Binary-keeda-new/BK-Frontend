"use client";

import { motion, AnimatePresence } from "framer-motion";
import clsx from "clsx";
import type { SortState } from "@/lib/topics/sorting/types";

interface SortingVisualizerProps {
  state: SortState | null;
}

const BLOCK_STYLES = {
  unsorted: "border-border-subtle bg-bg-surface text-text-primary",
  sorted: "border-accent-green bg-accent-green/25 text-text-primary shadow-[0_0_14px_rgba(34,197,94,0.6)]",
  comparing: "border-accent-purple bg-accent-purple/20 text-text-primary shadow-[0_0_12px_rgba(168,85,247,0.5)]",
  swapping: "border-accent-orange bg-accent-orange/20 text-text-primary shadow-[0_0_12px_rgba(249,115,22,0.5)]",
  active: "border-accent-cyan bg-accent-cyan/20 text-text-primary shadow-[0_0_12px_rgba(34,211,238,0.5)]",
  pivot: "border-accent-pink bg-accent-pink/20 text-text-primary shadow-[0_0_12px_rgba(236,72,153,0.5)]",
} as const;

export function SortingVisualizer({ state }: SortingVisualizerProps) {
  if (!state || state.array.length === 0) {
    return (
      <div className="flex h-40 items-center justify-center rounded-xl border border-dashed border-border-subtle text-sm text-text-muted">
        Enter an array and run the algorithm.
      </div>
    );
  }

  const hasRange = state.rangeStart !== undefined && state.rangeEnd !== undefined;

  return (
    <div className="space-y-4">
      {hasRange && (
        <div className="text-[11px] text-text-muted">
          Active range: <strong className="text-accent-pink">[{state.rangeStart}, {state.rangeEnd}]</strong>
        </div>
      )}

      <div className="flex flex-wrap items-end gap-2">
        <AnimatePresence initial={false}>
          {state.array.map((value, i) => {
            const isSorted = state.sortedIndices.includes(i);
            const isComparing = state.comparing.includes(i);
            const isSwapping = state.swapping.includes(i);
            const isActive = state.activeIndex === i;
            const isPivot = state.pivotIndex === i;
            const inRange = hasRange && i >= state.rangeStart! && i <= state.rangeEnd!;

            let style: string = BLOCK_STYLES.unsorted;
            if (isSorted) style = BLOCK_STYLES.sorted;
            if (isComparing) style = BLOCK_STYLES.comparing;
            if (isSwapping) style = BLOCK_STYLES.swapping;
            if (isActive && !isSwapping && !isComparing) style = BLOCK_STYLES.active;
            if (isPivot) style = BLOCK_STYLES.pivot;

            return (
              <motion.div
                key={i}
                layout
                initial={{ opacity: 0, scale: 0.7 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.7 }}
                transition={{ type: "spring", stiffness: 300, damping: 24 }}
                className={clsx("flex flex-col items-center gap-1", hasRange && !inRange && "opacity-30")}
              >
                <div
                  className={clsx(
                    "flex h-12 w-12 items-center justify-center rounded-lg border-2 font-mono text-base font-bold sm:h-14 sm:w-14",
                    style
                  )}
                >
                  {value}
                </div>
                <span className="text-[10px] font-semibold text-text-muted">{i}</span>
                {isPivot && <span className="text-[9px] font-bold text-accent-pink">pivot</span>}
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      <div className="flex flex-wrap gap-3 border-t border-border-subtle pt-3 text-[11px] text-text-muted">
        <LegendItem colorClass="border-border-subtle bg-bg-surface" label="Unsorted" />
        <LegendItem colorClass="border-accent-purple bg-accent-purple/20" label="Comparing" />
        <LegendItem colorClass="border-accent-orange bg-accent-orange/20" label="Swapping / shifting" />
        <LegendItem colorClass="border-accent-cyan bg-accent-cyan/20" label="Active" />
        <LegendItem colorClass="border-accent-pink bg-accent-pink/20" label="Pivot" />
        <LegendItem colorClass="border-accent-green bg-accent-green/25" label="Sorted" />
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
