"use client";

import { motion, AnimatePresence } from "framer-motion";
import clsx from "clsx";
import type { QueueState } from "@/lib/topics/queue/types";

const KIND_STYLES: Record<QueueState["kind"], string> = {
  none: "border-border-subtle bg-bg-surface",
  active: "border-accent-cyan bg-accent-cyan/20 shadow-[0_0_12px_rgba(34,211,238,0.5)]",
  new: "border-accent-green bg-accent-green/25 shadow-[0_0_14px_rgba(34,197,94,0.6)]",
  removed: "border-accent-red bg-accent-red/20",
  error: "border-accent-red bg-accent-red/10",
};

export function QueueVisualizer({ state }: { state: QueueState | null }) {
  if (!state) {
    return (
      <div className="flex h-40 items-center justify-center rounded-xl border border-dashed border-border-subtle text-sm text-text-muted">
        Enqueue a value to start the queue.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3 rounded-xl border border-border-subtle bg-bg-panel p-4">
        <span className="shrink-0 text-xs font-bold text-accent-pink">FRONT →</span>
        <div className="flex flex-1 flex-wrap items-center gap-2">
          <AnimatePresence initial={false}>
            {state.queue.length === 0 && <span className="text-xs text-text-muted">Queue is empty</span>}
            {state.queue.map((v, i) => (
              <motion.div
                key={i}
                layout
                initial={{ opacity: 0, scale: 0.7 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.7 }}
                transition={{ type: "spring", stiffness: 320, damping: 24 }}
                className={clsx(
                  "flex h-12 w-12 items-center justify-center rounded-lg border-2 font-mono text-sm font-bold text-text-primary",
                  state.highlight === i ? KIND_STYLES[state.kind] : KIND_STYLES.none
                )}
              >
                {v}
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
        <span className="shrink-0 text-xs font-bold text-accent-orange">← REAR</span>
      </div>
      <div className="text-xs text-text-secondary">
        Size: <strong className="text-text-primary">{state.queue.length}</strong>
      </div>
    </div>
  );
}
