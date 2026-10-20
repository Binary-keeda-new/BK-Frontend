"use client";

import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight } from "lucide-react";
import clsx from "clsx";
import type { SortLL012State } from "@/lib/topics/sort-linked-list-012/types";
import type { LinkedListNode } from "@/lib/topics/linked-list/types";

function NodeRow({ label, nodes, currentId }: { label: string; nodes: LinkedListNode[]; currentId?: number }) {
  return (
    <div>
      <div className="mb-1 text-xs font-semibold text-text-muted">{label}</div>
      <div className="flex min-h-[2.5rem] flex-wrap items-center gap-1 rounded-lg border border-border-subtle bg-bg-panel p-2">
        {nodes.length === 0 && <span className="px-1 text-xs text-text-muted">empty</span>}
        <AnimatePresence initial={false}>
          {nodes.map((n) => (
            <motion.div
              key={n.id}
              layout
              initial={{ opacity: 0, scale: 0.7 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.7 }}
              className="flex items-center gap-1"
            >
              <div
                className={clsx(
                  "flex h-9 w-9 items-center justify-center rounded-lg border-2 font-mono text-sm font-bold text-text-primary",
                  n.id === currentId ? "border-brand bg-brand/20 shadow-[0_0_10px_rgba(244,88,31,0.5)]" : "border-border-subtle bg-bg-surface"
                )}
              >
                {n.value}
              </div>
              <ArrowRight size={12} className="text-text-muted" />
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}

export function SortLL012Visualizer({ state }: { state: SortLL012State | null }) {
  if (!state) {
    return (
      <div className="flex h-40 items-center justify-center rounded-xl border border-dashed border-border-subtle text-sm text-text-muted">
        Enter a list of 0s, 1s, and 2s to begin.
      </div>
    );
  }

  const currentId = state.currentIndex !== null ? state.originalNodes[state.currentIndex]?.id : undefined;

  return (
    <div className="space-y-3">
      <NodeRow label="Original list" nodes={state.originalNodes} currentId={currentId} />
      <NodeRow label="0-bucket" nodes={state.zeros} />
      <NodeRow label="1-bucket" nodes={state.ones} />
      <NodeRow label="2-bucket" nodes={state.twos} />
      {state.resultNodes && <NodeRow label="Sorted result" nodes={state.resultNodes} />}
    </div>
  );
}
