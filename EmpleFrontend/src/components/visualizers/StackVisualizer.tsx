"use client";

import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft } from "lucide-react";
import clsx from "clsx";
import type { StackState } from "@/lib/topics/stack/types";
import { MAX_SIZE } from "@/lib/topics/stack/engine";

const KIND_STYLES: Record<StackState["kind"], string> = {
  none: "border-border-subtle bg-bg-surface",
  active: "border-accent-cyan bg-accent-cyan/20 shadow-[0_0_12px_rgba(34,211,238,0.5)]",
  new: "border-accent-green bg-accent-green/25 shadow-[0_0_14px_rgba(34,197,94,0.6)]",
  removed: "border-accent-red bg-accent-red/20",
  error: "border-accent-red bg-accent-red/10",
  pending: "border-dashed border-accent-cyan/70 bg-accent-cyan/10",
};

export function StackVisualizer({ state }: { state: StackState | null }) {
  if (!state) {
    return (
      <div className="flex h-40 items-center justify-center rounded-xl border border-dashed border-border-subtle text-sm text-text-muted">
        Push a value to start the stack.
      </div>
    );
  }

  const isFull = state.stack.length >= MAX_SIZE;
  const isOverflowError = state.kind === "error" && isFull;
  const ghostIndex =
    state.kind === "pending" && state.highlight !== null && state.highlight === state.stack.length ? state.highlight : null;

  // Natural (push) order: index 0 is the bottom of the stack. Rendered inside a
  // flex-col-reverse container, the first DOM child lands at the container's
  // bottom and the last DOM child — the most recently pushed value — lands at
  // the top, right where the open mouth of the container is.
  const rows = state.stack.map((v, i) => ({ v, i }));

  return (
    <div className="space-y-3">
      <div className="flex flex-col items-center gap-1.5">
        <span className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wide text-text-muted">
          Open top — push / pop happen here
        </span>

        <div className="flex items-start gap-2">
          {/* The container: closed sides + bottom, deliberately no top border/cap */}
          <div
            className={clsx(
              "flex min-h-[4.5rem] w-40 flex-col-reverse items-stretch gap-1.5 rounded-b-xl border-x-4 border-b-4 bg-bg-panel/60 p-2 pt-4 transition-colors",
              isOverflowError ? "animate-pulse border-accent-red" : "border-border-subtle"
            )}
          >
            <AnimatePresence initial={false}>
              {state.stack.length === 0 && !ghostIndex && (
                <motion.div
                  key="empty"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="py-3 text-center text-xs text-text-muted"
                >
                  Stack is empty
                </motion.div>
              )}

              {rows.map(({ v, i }) => {
                const isTop = state.top === i;
                const highlighted = state.highlight === i;
                return (
                  <motion.div
                    key={i}
                    layout
                    initial={{ opacity: 0, y: -24, scale: 0.85 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -24, scale: 0.85 }}
                    transition={{ type: "spring", stiffness: 320, damping: 24 }}
                    className="flex items-center gap-2"
                  >
                    <div
                      className={clsx(
                        "flex h-10 min-w-0 flex-1 items-center justify-center rounded-lg border-2 font-mono text-sm font-bold text-text-primary",
                        highlighted ? KIND_STYLES[state.kind] : KIND_STYLES.none
                      )}
                    >
                      {v}
                    </div>
                    {isTop && <TopTag />}
                  </motion.div>
                );
              })}

              {ghostIndex !== null && (
                <motion.div
                  key="ghost"
                  initial={{ opacity: 0, y: -16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="flex items-center gap-2"
                >
                  <div
                    className={clsx(
                      "flex h-10 min-w-0 flex-1 items-center justify-center rounded-lg border-2 font-mono text-xs font-bold text-text-muted",
                      KIND_STYLES.pending
                    )}
                  >
                    incoming…
                  </div>
                  <TopTag />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        <span className="text-[10px] font-semibold uppercase tracking-wide text-text-muted">Closed bottom</span>
      </div>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-text-secondary">
        <span>
          Size: <strong className="text-text-primary">{state.stack.length}</strong> / {MAX_SIZE}
        </span>
        <span>
          top = <strong className="font-mono text-text-primary">{state.top}</strong>
        </span>
        {isFull && <span className="font-semibold text-accent-red">Container full</span>}
      </div>
    </div>
  );
}

function TopTag() {
  return (
    <span className="flex shrink-0 items-center gap-0.5 rounded-md bg-bg-surface px-1.5 py-1 text-[9px] font-bold text-accent-pink">
      <ArrowLeft size={10} /> top
    </span>
  );
}
