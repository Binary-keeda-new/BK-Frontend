"use client";

import { motion, AnimatePresence } from "framer-motion";
import clsx from "clsx";
import type { VowelsState } from "@/lib/topics/vowels-in-string/types";

export function VowelsVisualizer({ state }: { state: VowelsState | null }) {
  if (!state) {
    return (
      <div className="flex h-40 items-center justify-center rounded-xl border border-dashed border-border-subtle text-sm text-text-muted">
        Enter a string to scan.
      </div>
    );
  }

  if (state.chars.length === 0) {
    return (
      <div className="flex h-24 items-center justify-center rounded-xl border border-dashed border-border-subtle text-sm text-text-muted">
        Empty string — nothing to scan.
      </div>
    );
  }

  const foundIndices = new Set(state.foundVowels.map((f) => f.index));

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end gap-2">
        <AnimatePresence initial={false}>
          {state.chars.map((ch, i) => {
            const isCurrent = i === state.currentIndex;
            const isFound = foundIndices.has(i);

            let style = "border-border-subtle bg-bg-surface text-text-primary";
            if (isFound) style = "border-brand bg-brand/20 text-text-primary shadow-[0_0_12px_rgba(244,88,31,0.5)]";
            if (isCurrent) style = "border-accent-cyan bg-accent-cyan/20 text-text-primary shadow-[0_0_12px_rgba(34,211,238,0.5)]";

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
                <div className={clsx("flex h-12 w-12 items-center justify-center rounded-lg border-2 font-mono text-base font-bold", style)}>
                  {ch === " " ? " " : ch}
                </div>
                <span className="text-[10px] font-semibold text-text-muted">{i}</span>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      <div className="rounded-lg bg-bg-panel px-3 py-2 text-sm text-text-secondary">
        Vowels found: <strong className="font-mono text-brand">{state.foundVowels.length}</strong>
        {state.foundVowels.length > 0 && (
          <span className="ml-2 font-mono text-text-primary">
            {state.foundVowels.map((f) => `'${f.char}'`).join(", ")}
          </span>
        )}
      </div>

      <div className="flex flex-wrap gap-3 border-t border-border-subtle pt-3 text-[11px] text-text-muted">
        <LegendItem colorClass="border-accent-cyan bg-accent-cyan/20" label="Currently checking" />
        <LegendItem colorClass="border-brand bg-brand/20" label="Vowel found" />
        <LegendItem colorClass="border-border-subtle bg-bg-surface" label="Not a vowel" />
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
