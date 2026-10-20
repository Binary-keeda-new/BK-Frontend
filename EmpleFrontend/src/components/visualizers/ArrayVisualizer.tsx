"use client";

import { motion, AnimatePresence } from "framer-motion";
import clsx from "clsx";
import type { ArrayState } from "@/lib/topics/array/types";

const HIGHLIGHT_STYLES: Record<ArrayState["highlightKind"], string> = {
  none: "border-border-subtle bg-bg-surface text-text-primary",
  active: "border-accent-cyan bg-accent-cyan/20 text-text-primary shadow-[0_0_12px_rgba(34,211,238,0.5)]",
  shift: "border-accent-orange bg-accent-orange/20 text-text-primary shadow-[0_0_12px_rgba(249,115,22,0.5)]",
  compare: "border-accent-purple bg-accent-purple/20 text-text-primary",
  new: "border-accent-green bg-accent-green/25 text-text-primary shadow-[0_0_14px_rgba(34,197,94,0.6)]",
  removed: "border-accent-red bg-accent-red/20 text-text-primary",
  grow: "border-accent-yellow bg-accent-yellow/15 text-text-primary",
};

interface ArrayVisualizerProps {
  state: ArrayState | null;
}

export function ArrayVisualizer({ state }: ArrayVisualizerProps) {
  if (!state) {
    return (
      <div className="flex h-40 items-center justify-center rounded-xl border border-dashed border-border-subtle text-sm text-text-muted">
        Run an operation to see the array.
      </div>
    );
  }

  const slots = Array.from({ length: Math.max(state.capacity, state.array.length) }, (_, i) => i);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end gap-2">
        <AnimatePresence initial={false}>
          {slots.map((i) => {
            const used = i < state.array.length;
            const value = state.array[i];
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
                    "flex h-12 w-12 items-center justify-center rounded-lg border-2 font-mono text-base font-bold transition-colors sm:h-14 sm:w-14",
                    used
                      ? highlighted
                        ? HIGHLIGHT_STYLES[state.highlightKind]
                        : HIGHLIGHT_STYLES.none
                      : "border-dashed border-border-subtle/60 bg-transparent text-text-muted"
                  )}
                >
                  {used ? value : ""}
                </div>
                <span className="text-[10px] font-semibold text-text-muted">{i}</span>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      <div className="flex flex-wrap gap-4 text-xs text-text-secondary">
        <span>
          Length: <strong className="text-text-primary">{state.array.length}</strong>
        </span>
        <span>
          Capacity: <strong className="text-text-primary">{state.capacity}</strong>
        </span>
      </div>

      <Legend />
    </div>
  );
}

function Legend() {
  const items: { kind: ArrayState["highlightKind"]; label: string }[] = [
    { kind: "active", label: "Active / target" },
    { kind: "shift", label: "Shifting" },
    { kind: "new", label: "Inserted / updated" },
    { kind: "removed", label: "Removed" },
    { kind: "grow", label: "Capacity growth" },
  ];
  return (
    <div className="flex flex-wrap gap-3 border-t border-border-subtle pt-3 text-[11px] text-text-muted">
      {items.map((it) => (
        <span key={it.kind} className="flex items-center gap-1.5">
          <span className={clsx("h-3 w-3 rounded border-2", HIGHLIGHT_STYLES[it.kind])} />
          {it.label}
        </span>
      ))}
    </div>
  );
}
