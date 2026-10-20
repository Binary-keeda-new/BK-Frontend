"use client";

import { motion } from "framer-motion";
import clsx from "clsx";
import type { BranchState, BranchKind } from "@/lib/topics/branching/types";

const BRANCHES: { kind: BranchKind; label: string; condition: string }[] = [
  { kind: "positive", label: "positive", condition: "value > 0" },
  { kind: "negative", label: "negative", condition: "value < 0" },
  { kind: "zero", label: "zero", condition: "else" },
];

export function BranchingVisualizer({ state }: { state: BranchState | null }) {
  if (!state) {
    return (
      <div className="flex h-40 items-center justify-center rounded-xl border border-dashed border-border-subtle text-sm text-text-muted">
        Enter a value and run classify(value).
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="rounded-lg bg-bg-panel px-3 py-2 text-sm text-text-secondary">
        Testing value = <strong className="font-mono text-accent-cyan">{state.value}</strong>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {BRANCHES.map((b) => {
          const taken = state.branchTaken === b.kind;
          const checking = state.checking === b.kind;
          const resolved = state.branchTaken !== null;
          return (
            <motion.div
              key={b.kind}
              layout
              className={clsx(
                "rounded-xl border-2 p-4 text-center transition-colors",
                taken
                  ? "border-accent-green bg-accent-green/20 shadow-[0_0_14px_rgba(34,197,94,0.6)]"
                  : checking
                  ? "border-accent-cyan bg-accent-cyan/20 shadow-[0_0_12px_rgba(34,211,238,0.5)]"
                  : resolved
                  ? "border-border-subtle/40 bg-bg-surface opacity-40"
                  : "border-border-subtle bg-bg-surface"
              )}
            >
              <div className="font-mono text-xs text-text-muted">{b.condition}</div>
              <div className="mt-1 font-bold text-text-primary">{b.label}</div>
            </motion.div>
          );
        })}
      </div>

      {state.output && (
        <div className="rounded-lg bg-bg-panel px-3 py-2 text-sm text-text-secondary">
          Output: <strong className="font-mono text-accent-green">&quot;{state.output}&quot;</strong>
        </div>
      )}

      <div className="flex flex-wrap gap-3 border-t border-border-subtle pt-3 text-[11px] text-text-muted">
        <LegendItem color="border-accent-cyan bg-accent-cyan/20" label="Currently checking" />
        <LegendItem color="border-accent-green bg-accent-green/20" label="Branch taken" />
        <LegendItem color="border-border-subtle/40 opacity-40" label="Not taken" />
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
