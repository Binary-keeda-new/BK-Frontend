"use client";

import { motion, AnimatePresence } from "framer-motion";
import clsx from "clsx";
import type { RecursionState } from "@/lib/topics/recursion/types";

export function RecursionVisualizer({ state }: { state: RecursionState | null }) {
  if (!state) {
    return (
      <div className="flex h-40 items-center justify-center rounded-xl border border-dashed border-border-subtle text-sm text-text-muted">
        Pick a value of n and run factorial(n).
      </div>
    );
  }

  const reversed = [...state.callStack].reverse();

  return (
    <div className="space-y-4">
      <div className="flex flex-col items-center gap-2 rounded-xl border border-border-subtle bg-bg-panel p-4">
        <span className="text-[10px] font-semibold uppercase tracking-wide text-text-muted">Top of stack (most recent call)</span>
        <div className="flex min-h-[4rem] w-56 flex-col-reverse items-center gap-1.5">
          <AnimatePresence initial={false}>
            {state.callStack.length === 0 && <div className="text-xs text-text-muted">Call stack is empty</div>}
            {reversed.map((frame) => {
              const active = state.highlightId === frame.id;
              let colorClass = "border-border-subtle bg-bg-surface";
              if (active && state.phase === "calling") colorClass = "border-accent-cyan bg-accent-cyan/20 shadow-[0_0_12px_rgba(34,211,238,0.5)]";
              if (active && state.phase === "base-case") colorClass = "border-accent-green bg-accent-green/25 shadow-[0_0_14px_rgba(34,197,94,0.6)]";
              if (active && state.phase === "returning") colorClass = "border-accent-orange bg-accent-orange/20 shadow-[0_0_12px_rgba(249,115,22,0.5)]";
              return (
                <motion.div
                  key={frame.id}
                  layout
                  initial={{ opacity: 0, y: -16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -16 }}
                  transition={{ type: "spring", stiffness: 320, damping: 24 }}
                  className={clsx("flex h-11 w-full items-center justify-center rounded-lg border-2 font-mono text-sm font-bold text-text-primary", colorClass)}
                >
                  factorial({frame.n}) = {frame.result ?? "?"}
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
        <span className="text-[10px] font-semibold uppercase tracking-wide text-text-muted">Bottom of stack (outermost call)</span>
      </div>

      <div className="flex flex-wrap gap-3 border-t border-border-subtle pt-3 text-[11px] text-text-muted">
        <LegendItem color="border-accent-cyan bg-accent-cyan/20" label="Calling (going deeper)" />
        <LegendItem color="border-accent-green bg-accent-green/25" label="Base case" />
        <LegendItem color="border-accent-orange bg-accent-orange/20" label="Returning (unwinding)" />
      </div>
    </div>
  );
}

function LegendItem({ color, label }: { color: string; label: string }) {
  return (
    <span className="flex items-center gap-1.5">
      <span className={clsx("h-3 w-3 rounded border-2", color)} />
      {label}
    </span>
  );
}
