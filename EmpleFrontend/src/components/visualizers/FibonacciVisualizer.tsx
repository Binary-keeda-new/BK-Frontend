"use client";

import { motion, AnimatePresence } from "framer-motion";
import clsx from "clsx";
import type { FibonacciState } from "@/lib/topics/fibonacci/types";

export function FibonacciVisualizer({ state }: { state: FibonacciState | null }) {
  if (!state || state.sequence.length === 0) {
    return (
      <div className="flex h-40 items-center justify-center rounded-xl border border-dashed border-border-subtle text-sm text-text-muted">
        Pick how many terms to build.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <AnimatePresence initial={false}>
          {state.sequence.map((value, i) => {
            const isNew = state.newIndex === i;
            const isSource = state.sourceIndices?.includes(i) ?? false;
            let style = "border-border-subtle bg-bg-surface text-text-primary";
            if (isSource) style = "border-accent-purple bg-accent-purple/20 text-text-primary shadow-[0_0_10px_rgba(168,85,247,0.5)]";
            if (isNew) style = "border-brand bg-brand/20 text-text-primary shadow-[0_0_12px_rgba(244,88,31,0.5)]";

            return (
              <motion.div
                key={i}
                layout
                initial={{ opacity: 0, scale: 0.7 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.7 }}
                transition={{ type: "spring", stiffness: 300, damping: 24 }}
                className="flex flex-col items-center gap-1"
              >
                <div className={clsx("flex h-11 w-11 items-center justify-center rounded-lg border-2 font-mono text-sm font-bold", style)}>
                  {value}
                </div>
                <span className="text-[10px] font-semibold text-text-muted">{i}</span>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      <div className="flex flex-wrap gap-3 border-t border-border-subtle pt-3 text-[11px] text-text-muted">
        <LegendItem colorClass="border-accent-purple bg-accent-purple/20" label="Source terms (being summed)" />
        <LegendItem colorClass="border-brand bg-brand/20" label="Newest term" />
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
