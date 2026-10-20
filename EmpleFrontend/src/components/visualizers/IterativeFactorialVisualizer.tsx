"use client";

import { motion } from "framer-motion";
import type { IterativeFactorialState } from "@/lib/topics/factorial/types";

export function IterativeFactorialVisualizer({ state }: { state: IterativeFactorialState | null }) {
  if (!state) {
    return (
      <div className="flex h-40 items-center justify-center rounded-xl border border-dashed border-border-subtle text-sm text-text-muted">
        Pick a value of n and run the loop.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-3">
        <div className="flex flex-col items-center gap-1 rounded-lg border-2 border-border-subtle bg-bg-surface px-5 py-3">
          <span className="text-[10px] font-semibold uppercase tracking-wide text-text-muted">i</span>
          <span className="font-mono text-xl font-bold text-text-primary">{state.i ?? "—"}</span>
        </div>
        <motion.div
          layout
          className="flex flex-col items-center gap-1 rounded-lg border-2 border-brand bg-brand/15 px-5 py-3 shadow-[0_0_12px_rgba(244,88,31,0.4)]"
        >
          <span className="text-[10px] font-semibold uppercase tracking-wide text-text-muted">result</span>
          <span className="font-mono text-xl font-bold text-text-primary">{state.result}</span>
        </motion.div>
      </div>
      <div className="text-xs text-text-muted">No call stack — just two variables, updated n times. Compare this to the Recursive tab.</div>
    </div>
  );
}
