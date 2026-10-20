"use client";

import { motion, AnimatePresence } from "framer-motion";
import clsx from "clsx";
import type { ValidParenState } from "@/lib/topics/valid-parentheses/types";

const KIND_STYLES: Record<ValidParenState["kind"], string> = {
  none: "border-border-subtle bg-bg-surface",
  active: "border-brand bg-brand/20 shadow-[0_0_12px_rgba(244,88,31,0.5)]",
  new: "border-accent-green bg-accent-green/25 shadow-[0_0_14px_rgba(34,197,94,0.6)]",
  removed: "border-accent-purple bg-accent-purple/20",
  error: "border-accent-red bg-accent-red/20",
};

export function ValidParenthesesVisualizer({ state }: { state: ValidParenState | null }) {
  if (!state) {
    return (
      <div className="flex h-40 items-center justify-center rounded-xl border border-dashed border-border-subtle text-sm text-text-muted">
        Enter a string of brackets to validate.
      </div>
    );
  }

  const reversedStack = [...state.stack].reverse();

  return (
    <div className="space-y-4">
      <div>
        <div className="mb-1.5 text-xs font-semibold text-text-muted">Input</div>
        <div className="flex flex-wrap gap-1.5">
          {state.input.split("").map((ch, i) => (
            <div
              key={i}
              className={clsx(
                "flex h-10 w-10 items-center justify-center rounded-lg border-2 font-mono text-base font-bold",
                i === state.index ? "border-brand bg-brand/20 shadow-[0_0_12px_rgba(244,88,31,0.5)]" : "border-border-subtle bg-bg-surface"
              )}
            >
              {ch}
            </div>
          ))}
        </div>
      </div>

      <div className="flex flex-col items-center gap-2 rounded-xl border border-border-subtle bg-bg-panel p-4">
        <span className="text-[10px] font-semibold uppercase tracking-wide text-text-muted">Top</span>
        <div className="flex min-h-[4rem] w-32 flex-col-reverse items-center gap-1.5">
          <AnimatePresence initial={false}>
            {state.stack.length === 0 && <div className="text-xs text-text-muted">Stack is empty</div>}
            {reversedStack.map((item) => (
              <motion.div
                key={item.id}
                layout
                initial={{ opacity: 0, y: -16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -16 }}
                transition={{ type: "spring", stiffness: 320, damping: 24 }}
                className={clsx(
                  "flex h-10 w-full items-center justify-center rounded-lg border-2 font-mono text-sm font-bold text-text-primary",
                  state.highlightId === item.id ? KIND_STYLES[state.kind] : KIND_STYLES.none
                )}
              >
                {item.char}
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
        <span className="text-[10px] font-semibold uppercase tracking-wide text-text-muted">Bottom</span>
      </div>

      {state.isValid !== null && (
        <div
          className={clsx(
            "rounded-lg px-3 py-2 text-sm font-semibold",
            state.isValid ? "bg-accent-green/15 text-accent-green" : "bg-accent-red/15 text-accent-red"
          )}
        >
          {state.isValid ? "✓ Valid" : "✗ Invalid"}
        </div>
      )}
    </div>
  );
}
