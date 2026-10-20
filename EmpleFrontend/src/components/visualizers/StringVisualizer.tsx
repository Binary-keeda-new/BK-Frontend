"use client";

import { motion, AnimatePresence } from "framer-motion";
import clsx from "clsx";
import type { StringState } from "@/lib/topics/string/types";

const HIGHLIGHT_STYLES: Record<StringState["highlightKind"], string> = {
  none: "border-border-subtle bg-bg-surface text-text-primary",
  active: "border-accent-cyan bg-accent-cyan/20 text-text-primary shadow-[0_0_12px_rgba(34,211,238,0.5)]",
  shift: "border-accent-orange bg-accent-orange/20 text-text-primary shadow-[0_0_12px_rgba(249,115,22,0.5)]",
  new: "border-accent-green bg-accent-green/25 text-text-primary shadow-[0_0_14px_rgba(34,197,94,0.6)]",
  removed: "border-accent-red bg-accent-red/20 text-text-primary",
};

export function StringVisualizer({ state }: { state: StringState | null }) {
  if (!state) {
    return (
      <div className="flex h-40 items-center justify-center rounded-xl border border-dashed border-border-subtle text-sm text-text-muted">
        Enter a string to begin.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end gap-2">
        <AnimatePresence initial={false}>
          {state.chars.map((ch, i) => {
            const highlighted = state.highlight.includes(i);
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
                <div
                  className={clsx(
                    "flex h-12 w-12 items-center justify-center rounded-lg border-2 font-mono text-base font-bold",
                    highlighted ? HIGHLIGHT_STYLES[state.highlightKind] : HIGHLIGHT_STYLES.none
                  )}
                >
                  {ch === " " ? " " : ch}
                </div>
                <span className="text-[10px] font-semibold text-text-muted">{i}</span>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      {state.resultChar !== undefined && (
        <div className="rounded-lg bg-bg-panel px-3 py-2 text-sm text-text-secondary">
          Result: <strong className="font-mono text-accent-cyan">&apos;{state.resultChar}&apos;</strong>
        </div>
      )}

      <div className="text-xs text-text-secondary">
        Length: <strong className="text-text-primary">{state.chars.length}</strong>
      </div>
    </div>
  );
}
