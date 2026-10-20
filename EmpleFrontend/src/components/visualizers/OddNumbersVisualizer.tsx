"use client";

import { motion } from "framer-motion";
import clsx from "clsx";
import { ConsoleVisualizer } from "./ConsoleVisualizer";
import type { OddNumbersState } from "@/lib/topics/odd-numbers-range/types";

export function OddNumbersVisualizer({ state }: { state: OddNumbersState | null }) {
  if (!state) {
    return (
      <div className="flex h-40 items-center justify-center rounded-xl border border-dashed border-border-subtle text-sm text-text-muted">
        Enter a start and end value.
      </div>
    );
  }

  const numbers = Array.from({ length: state.end - state.start + 1 }, (_, i) => state.start + i);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {numbers.map((n) => {
          const isCurrent = n === state.current;
          const isPrinted = state.printed.includes(n);
          const isChecked = state.current !== null && n <= state.current;

          let style = "border-border-subtle bg-bg-surface text-text-primary";
          if (isChecked && !isPrinted) style = "border-border-subtle/40 bg-transparent text-text-muted opacity-50";
          if (isPrinted) style = "border-brand bg-brand/20 text-text-primary shadow-[0_0_12px_rgba(244,88,31,0.5)]";
          if (isCurrent) style = "border-accent-cyan bg-accent-cyan/20 text-text-primary shadow-[0_0_12px_rgba(34,211,238,0.5)]";

          return (
            <motion.div
              key={n}
              layout
              className={clsx("flex h-11 w-11 items-center justify-center rounded-lg border-2 font-mono text-sm font-bold", style)}
            >
              {n}
            </motion.div>
          );
        })}
      </div>

      <ConsoleVisualizer lines={state.printed.map((n) => String(n))} title="Odd numbers printed" />

      <div className="flex flex-wrap gap-3 border-t border-border-subtle pt-3 text-[11px] text-text-muted">
        <LegendItem colorClass="border-accent-cyan bg-accent-cyan/20" label="Currently checking" />
        <LegendItem colorClass="border-brand bg-brand/20" label="Odd — printed" />
        <LegendItem colorClass="border-border-subtle/40 opacity-50" label="Checked, even" />
        <LegendItem colorClass="border-border-subtle bg-bg-surface" label="Not yet checked" />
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
