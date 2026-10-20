"use client";

import { motion } from "framer-motion";
import clsx from "clsx";
import type { SwitchCaseState } from "@/lib/topics/switch-case/types";

const CASES: { id: number; label: string }[] = [
  { id: 1, label: "Monday" },
  { id: 2, label: "Tuesday" },
  { id: 3, label: "Wednesday" },
  { id: 4, label: "Thursday" },
  { id: 5, label: "Friday" },
  { id: 6, label: "Saturday" },
  { id: 7, label: "Sunday" },
];

export function SwitchCaseVisualizer({ state }: { state: SwitchCaseState | null }) {
  if (!state) {
    return (
      <div className="flex h-40 items-center justify-center rounded-xl border border-dashed border-border-subtle text-sm text-text-muted">
        Enter a value and run switch(value).
      </div>
    );
  }

  const resolved = state.matchedCase !== null;
  const lastChecking = !resolved && state.checkedCases.length > 0 ? state.checkedCases[state.checkedCases.length - 1] : null;

  return (
    <div className="space-y-4">
      <div className="rounded-lg bg-bg-panel px-3 py-2 text-sm text-text-secondary">
        switch (value = <strong className="font-mono text-accent-cyan">{state.value}</strong>)
      </div>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {CASES.map((c) => {
          const matched = state.matchedCase === c.id;
          const checking = c.id === lastChecking;
          return (
            <motion.div
              key={c.id}
              layout
              className={clsx(
                "rounded-xl border-2 p-3 text-center transition-colors",
                matched
                  ? "border-accent-green bg-accent-green/20 shadow-[0_0_14px_rgba(34,197,94,0.6)]"
                  : checking
                  ? "border-accent-cyan bg-accent-cyan/20 shadow-[0_0_12px_rgba(34,211,238,0.5)]"
                  : "border-border-subtle bg-bg-surface opacity-40"
              )}
            >
              <div className="font-mono text-[10px] text-text-muted">case {c.id}</div>
              <div className="mt-1 text-xs font-bold text-text-primary">{c.label}</div>
            </motion.div>
          );
        })}
        <motion.div
          layout
          className={clsx(
            "rounded-xl border-2 p-3 text-center transition-colors",
            state.matchedCase === "default"
              ? "border-accent-green bg-accent-green/20 shadow-[0_0_14px_rgba(34,197,94,0.6)]"
              : "border-border-subtle bg-bg-surface opacity-40"
          )}
        >
          <div className="font-mono text-[10px] text-text-muted">default</div>
          <div className="mt-1 text-xs font-bold text-text-primary">Invalid day</div>
        </motion.div>
      </div>

      {state.output && (
        <div className="rounded-lg bg-bg-panel px-3 py-2 text-sm text-text-secondary">
          Output: <strong className="font-mono text-accent-green">&quot;{state.output}&quot;</strong>
        </div>
      )}

      <div className="flex flex-wrap gap-3 border-t border-border-subtle pt-3 text-[11px] text-text-muted">
        <LegendItem color="border-accent-cyan bg-accent-cyan/20" label="Currently checking" />
        <LegendItem color="border-accent-green bg-accent-green/20" label="Matched" />
        <LegendItem color="border-border-subtle/40 opacity-40" label="Checked, no match / not reached" />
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
