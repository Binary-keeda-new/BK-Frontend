"use client";

import { motion, AnimatePresence } from "framer-motion";
import clsx from "clsx";
import type { HashState } from "@/lib/topics/hashing/types";

export function HashingVisualizer({ state }: { state: HashState | null }) {
  if (!state) {
    return (
      <div className="flex h-40 items-center justify-center rounded-xl border border-dashed border-border-subtle text-sm text-text-muted">
        Insert a key to begin.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div
        className="flex items-center gap-2 rounded-lg border border-border-subtle bg-bg-panel px-3 py-2 text-xs"
        title="Fixed hash function — not editable"
      >
        <span className="shrink-0 rounded bg-bg-surface px-1.5 py-0.5 font-semibold uppercase tracking-wide text-text-muted">
          Hash function
        </span>
        <code className="font-mono text-text-primary">
          h(key) = ((key % {state.tableSize}) + {state.tableSize}) % {state.tableSize}
        </code>
      </div>
      {Array.from({ length: state.tableSize }, (_, bucketIndex) => {
        const chain = state.buckets[bucketIndex] ?? [];
        const isActiveBucket = state.activeBucket === bucketIndex;
        return (
          <div key={bucketIndex} className="flex items-center gap-2">
            <div
              className={clsx(
                "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border-2 font-mono text-xs font-bold",
                isActiveBucket ? "border-brand bg-brand/20 text-text-primary" : "border-border-subtle bg-bg-surface text-text-muted"
              )}
            >
              {bucketIndex}
            </div>
            <div className="flex min-h-[2.25rem] flex-1 flex-wrap items-center gap-1.5 rounded-lg border border-dashed border-border-subtle/60 px-2 py-1">
              {chain.length === 0 && <span className="text-[11px] text-text-muted">empty</span>}
              <AnimatePresence initial={false}>
                {chain.map((entry, i) => {
                  const highlighted = isActiveBucket && state.activeChainIndex === i;
                  let style = "border-border-subtle bg-bg-surface";
                  if (highlighted && state.kind === "new") style = "border-accent-green bg-accent-green/25 shadow-[0_0_10px_rgba(34,197,94,0.6)]";
                  else if (highlighted && state.kind === "found") style = "border-accent-green bg-accent-green/25 shadow-[0_0_10px_rgba(34,197,94,0.6)]";
                  else if (highlighted) style = "border-brand bg-brand/20";
                  return (
                    <motion.div
                      key={`${entry.key}-${i}`}
                      layout
                      initial={{ opacity: 0, scale: 0.7 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.7 }}
                      className={clsx("rounded-md border-2 px-2 py-1 font-mono text-xs font-bold text-text-primary", style)}
                    >
                      {entry.key}:{entry.value}
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>
          </div>
        );
      })}
      <div className="flex flex-wrap gap-3 border-t border-border-subtle pt-3 text-[11px] text-text-muted">
        <span className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded border-2 border-brand bg-brand/20" /> Hashed bucket / active
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded border-2 border-accent-green bg-accent-green/25" /> Found / inserted
        </span>
      </div>
    </div>
  );
}
