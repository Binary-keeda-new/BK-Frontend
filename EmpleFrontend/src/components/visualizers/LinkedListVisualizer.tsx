"use client";

import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, ArrowLeftRight, RotateCw } from "lucide-react";
import clsx from "clsx";
import type { LinkedListState, LinkedListVariant } from "@/lib/topics/linked-list/types";

const KIND_STYLES: Record<LinkedListState["highlightKind"], string> = {
  none: "border-border-subtle bg-bg-surface",
  active: "border-accent-cyan bg-accent-cyan/20 shadow-[0_0_12px_rgba(34,211,238,0.5)]",
  new: "border-accent-green bg-accent-green/25 shadow-[0_0_14px_rgba(34,197,94,0.6)]",
  removed: "border-accent-red bg-accent-red/20",
  compare: "border-accent-purple bg-accent-purple/20",
};

interface LinkedListVisualizerProps {
  state: LinkedListState | null;
  variant?: LinkedListVariant;
}

export function LinkedListVisualizer({ state, variant = "singly" }: LinkedListVisualizerProps) {
  if (!state) {
    return (
      <div className="flex h-40 items-center justify-center rounded-xl border border-dashed border-border-subtle text-sm text-text-muted">
        Insert a node to begin.
      </div>
    );
  }

  const LinkIcon = variant === "doubly" ? ArrowLeftRight : ArrowRight;
  const pendingNode = state.pendingNode ?? null;

  return (
    <div className="space-y-4">
      <AnimatePresence initial={false}>
        {pendingNode && (
          <motion.div
            key="staging"
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            className="flex items-center gap-2 rounded-xl border-2 border-dashed border-accent-green/60 bg-accent-green/5 p-3"
          >
            <span className="shrink-0 rounded-md bg-bg-surface px-2 py-1 text-[10px] font-bold text-accent-green">
              NEW NODE (not linked yet)
            </span>
            <motion.div
              layoutId={`node-${pendingNode.id}`}
              className="flex h-12 min-w-[3rem] items-center justify-center rounded-lg border-2 border-accent-green bg-accent-green/25 px-2 font-mono text-sm font-bold text-text-primary shadow-[0_0_14px_rgba(34,197,94,0.6)]"
            >
              {pendingNode.value}
            </motion.div>
            <span className="font-mono text-xs text-text-muted">next → ?</span>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex flex-wrap items-center gap-1 rounded-xl border border-border-subtle bg-bg-panel p-4">
        <span className="mr-1 rounded-md bg-bg-surface px-2 py-1 text-[10px] font-bold text-accent-pink">HEAD</span>
        <LinkIcon size={14} className="text-text-muted" />
        <AnimatePresence initial={false}>
          {state.nodes.length === 0 && <span className="px-2 text-xs text-text-muted">empty list</span>}
          {state.nodes.map((node, i) => {
            const highlighted = state.highlightIds.includes(node.id);
            const isLast = i === state.nodes.length - 1;
            return (
              <motion.div
                key={node.id}
                layout
                initial={{ opacity: 0, scale: 0.7 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.7 }}
                transition={{ type: "spring", stiffness: 300, damping: 24 }}
                className="flex items-center gap-1"
              >
                <motion.div
                  layoutId={`node-${node.id}`}
                  className={clsx(
                    "flex h-12 min-w-[3rem] items-center justify-center rounded-lg border-2 px-2 font-mono text-sm font-bold text-text-primary",
                    highlighted ? KIND_STYLES[state.highlightKind] : KIND_STYLES.none
                  )}
                >
                  {node.value}
                </motion.div>
                {!(isLast && variant === "circular") && <LinkIcon size={14} className="text-text-muted" />}
              </motion.div>
            );
          })}
        </AnimatePresence>
        {variant === "circular" && state.nodes.length > 0 ? (
          <span className="flex items-center gap-1 rounded-md bg-bg-surface px-2 py-1 text-[10px] font-bold text-accent-cyan">
            <RotateCw size={11} /> BACK TO HEAD
          </span>
        ) : (
          <span className="rounded-md bg-bg-surface px-2 py-1 text-[10px] font-bold text-accent-orange">NULL</span>
        )}
      </div>
      <div className="text-xs text-text-secondary">
        Length: <strong className="text-text-primary">{state.nodes.length}</strong>
        {variant === "doubly" && <span className="ml-3 text-text-muted">↔ pointers run both directions</span>}
        {variant === "circular" && <span className="ml-3 text-text-muted">↻ the tail wraps back to the head</span>}
      </div>
    </div>
  );
}
