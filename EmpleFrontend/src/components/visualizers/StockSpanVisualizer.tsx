"use client";

import { motion, AnimatePresence } from "framer-motion";
import clsx from "clsx";
import type { StockSpanState } from "@/lib/topics/stock-span/types";

const KIND_STYLES: Record<StockSpanState["kind"], string> = {
  none: "border-border-subtle bg-bg-surface",
  active: "border-brand bg-brand/20 shadow-[0_0_12px_rgba(244,88,31,0.5)]",
  new: "border-accent-green bg-accent-green/25 shadow-[0_0_14px_rgba(34,197,94,0.6)]",
  removed: "border-accent-red bg-accent-red/20",
};

export function StockSpanVisualizer({ state }: { state: StockSpanState | null }) {
  if (!state || state.prices.length === 0) {
    return (
      <div className="flex h-40 items-center justify-center rounded-xl border border-dashed border-border-subtle text-sm text-text-muted">
        Enter daily prices to compute spans.
      </div>
    );
  }

  const stackIds = new Set(state.stack.map((it) => it.id));

  return (
    <div className="space-y-4">
      <div>
        <div className="mb-1.5 text-xs font-semibold text-text-muted">Prices &amp; spans</div>
        <div className="flex flex-wrap gap-2">
          {state.prices.map((price, i) => {
            const stackItem = state.stack.find((it) => it.index === i);
            const highlighted = stackItem && stackItem.id === state.highlightId;
            return (
              <motion.div key={i} layout className="flex flex-col items-center gap-1">
                <div
                  className={clsx(
                    "flex h-12 w-12 items-center justify-center rounded-lg border-2 font-mono text-sm font-bold sm:h-14 sm:w-14",
                    i === state.index
                      ? "border-brand bg-brand/20 shadow-[0_0_12px_rgba(244,88,31,0.5)]"
                      : stackIds.has(stackItem?.id ?? -1)
                      ? "border-accent-cyan/50 bg-bg-surface"
                      : "border-border-subtle bg-bg-surface"
                  )}
                >
                  {price}
                </div>
                <span className="text-[10px] text-text-muted">day {i}</span>
                <span className="text-[11px] font-bold text-accent-green">
                  {state.spans[i] !== null ? `span ${state.spans[i]}` : "—"}
                </span>
              </motion.div>
            );
          })}
        </div>
      </div>

      <div className="flex flex-col items-center gap-2 rounded-xl border border-border-subtle bg-bg-panel p-4">
        <span className="text-[10px] font-semibold uppercase tracking-wide text-text-muted">Stack (top → bottom)</span>
        <div className="flex flex-wrap items-center gap-1.5">
          <AnimatePresence initial={false}>
            {state.stack.length === 0 && <div className="text-xs text-text-muted">empty</div>}
            {[...state.stack].reverse().map((item) => (
              <motion.div
                key={item.id}
                layout
                initial={{ opacity: 0, scale: 0.7 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.7 }}
                className={clsx(
                  "flex h-10 w-16 items-center justify-center rounded-lg border-2 font-mono text-xs font-bold",
                  state.highlightId === item.id ? KIND_STYLES[state.kind] : KIND_STYLES.none
                )}
              >
                d{item.index}:{item.price}
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
