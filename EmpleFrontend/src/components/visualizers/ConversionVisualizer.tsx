"use client";

import { motion, AnimatePresence } from "framer-motion";
import clsx from "clsx";
import type { ConversionState } from "@/lib/topics/stack-queue-interconversion/types";

const KIND_STYLES: Record<ConversionState["kind"], string> = {
  none: "border-border-subtle bg-bg-surface",
  active: "border-brand bg-brand/20 shadow-[0_0_12px_rgba(244,88,31,0.5)]",
  new: "border-accent-green bg-accent-green/25 shadow-[0_0_14px_rgba(34,197,94,0.6)]",
  removed: "border-accent-red bg-accent-red/20",
  error: "border-accent-red bg-accent-red/10",
};

interface ConversionVisualizerProps {
  state: ConversionState | null;
  isQueueMode: boolean;
}

export function ConversionVisualizer({ state, isQueueMode }: ConversionVisualizerProps) {
  if (!state) {
    return (
      <div className="flex h-40 items-center justify-center rounded-xl border border-dashed border-border-subtle text-sm text-text-muted">
        Run an operation to see the underlying structure.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {isQueueMode ? (
        <div className="flex items-center gap-3 rounded-xl border border-border-subtle bg-bg-panel p-4">
          <span className="shrink-0 text-xs font-bold text-accent-pink">FRONT →</span>
          <div className="flex flex-1 flex-wrap items-center gap-2">
            <AnimatePresence initial={false}>
              {state.primary.length === 0 && <span className="text-xs text-text-muted">Queue is empty</span>}
              {state.primary.map((v, i) => (
                <motion.div
                  key={i}
                  layout
                  initial={{ opacity: 0, scale: 0.7 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.7 }}
                  className={clsx(
                    "flex h-11 w-11 items-center justify-center rounded-lg border-2 font-mono text-sm font-bold text-text-primary",
                    state.highlightArray === "primary" && state.highlightIndex === i ? KIND_STYLES[state.kind] : KIND_STYLES.none
                  )}
                >
                  {v}
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
          <span className="shrink-0 text-xs font-bold text-accent-orange">← REAR</span>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3">
          <StackColumn
            label="in"
            items={state.primary}
            highlight={state.highlightArray === "primary" ? state.highlightIndex : null}
            kind={state.kind}
          />
          <StackColumn
            label="out"
            items={state.secondary}
            highlight={state.highlightArray === "secondary" ? state.highlightIndex : null}
            kind={state.kind}
          />
        </div>
      )}

      {state.resultValue !== null && (
        <div className="rounded-lg bg-bg-panel px-3 py-2 text-sm text-text-secondary">
          Result: <strong className="font-mono text-brand">{state.resultValue}</strong>
        </div>
      )}
    </div>
  );
}

function StackColumn({
  label,
  items,
  highlight,
  kind,
}: {
  label: string;
  items: number[];
  highlight?: number | null;
  kind?: ConversionState["kind"];
}) {
  const reversed = [...items].map((v, i) => ({ v, i })).reverse();
  return (
    <div className="flex flex-col items-center gap-2 rounded-xl border border-border-subtle bg-bg-panel p-3">
      <span className="text-[10px] font-bold uppercase tracking-wide text-text-muted">{label}</span>
      <div className="flex min-h-[3.5rem] w-full flex-col-reverse items-center gap-1.5">
        <AnimatePresence initial={false}>
          {items.length === 0 && <div className="text-xs text-text-muted">empty</div>}
          {reversed.map(({ v, i }) => (
            <motion.div
              key={i}
              layout
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              className={clsx(
                "flex h-9 w-full items-center justify-center rounded-lg border-2 font-mono text-xs font-bold text-text-primary",
                highlight === i && kind ? KIND_STYLES[kind] : KIND_STYLES.none
              )}
            >
              {v}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
