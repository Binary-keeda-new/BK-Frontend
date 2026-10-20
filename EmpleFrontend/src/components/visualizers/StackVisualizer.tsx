"use client";

import { motion, AnimatePresence } from "framer-motion";
import clsx from "clsx";
import type { StackState } from "@/lib/topics/stack/types";

const KIND_STYLES: Record<StackState["kind"], string> = {
  none: "border-border-subtle bg-bg-surface",
  active: "border-accent-cyan bg-accent-cyan/20 shadow-[0_0_12px_rgba(34,211,238,0.5)]",
  new: "border-accent-green bg-accent-green/25 shadow-[0_0_14px_rgba(34,197,94,0.6)]",
  removed: "border-accent-red bg-accent-red/20",
  error: "border-accent-red bg-accent-red/10",
};

export function StackVisualizer({ state }: { state: StackState | null }) {
  if (!state) {
    return (
      <div className="flex h-40 items-center justify-center rounded-xl border border-dashed border-border-subtle text-sm text-text-muted">
        Push a value to start the stack.
      </div>
    );
  }

  const reversed = [...state.stack].map((v, i) => ({ v, i })).reverse();

  return (
    <div className="space-y-4">
      <div className="flex flex-col items-center gap-2 rounded-xl border border-border-subtle bg-bg-panel p-4">
        <span className="text-[10px] font-semibold uppercase tracking-wide text-text-muted">Top</span>
        <div className="flex min-h-[4rem] w-40 flex-col-reverse items-center gap-1.5">
          <AnimatePresence initial={false}>
            {state.stack.length === 0 && (
              <div className="text-xs text-text-muted">Stack is empty</div>
            )}
            {reversed.map(({ v, i }) => (
              <motion.div
                key={i}
                layout
                initial={{ opacity: 0, y: -16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -16 }}
                transition={{ type: "spring", stiffness: 320, damping: 24 }}
                className={clsx(
                  "flex h-10 w-full items-center justify-center rounded-lg border-2 font-mono text-sm font-bold text-text-primary",
                  state.highlight === i ? KIND_STYLES[state.kind] : KIND_STYLES.none
                )}
              >
                {v}
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
        <span className="text-[10px] font-semibold uppercase tracking-wide text-text-muted">Bottom</span>
      </div>
      <div className="text-xs text-text-secondary">
        Size: <strong className="text-text-primary">{state.stack.length}</strong>
      </div>
    </div>
  );
}
