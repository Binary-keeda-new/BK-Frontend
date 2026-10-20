"use client";

import { motion, AnimatePresence } from "framer-motion";
import clsx from "clsx";
import type { PrimeState } from "@/lib/topics/prime-number/types";

export function PrimeNumberVisualizer({ state }: { state: PrimeState | null }) {
  if (!state) {
    return (
      <div className="flex h-40 items-center justify-center rounded-xl border border-dashed border-border-subtle text-sm text-text-muted">
        Enter a number and run check-prime(n).
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="rounded-lg bg-bg-panel px-3 py-2 text-sm text-text-secondary">
        Testing n = <strong className="font-mono text-accent-cyan">{state.number}</strong>
      </div>

      {state.checkedDivisors.length === 0 && state.isPrime === null && (
        <div className="text-xs text-text-muted">No divisors to check — the square-root bound is below 2.</div>
      )}

      <div className="flex flex-wrap gap-2">
        <AnimatePresence initial={false}>
          {state.checkedDivisors.map((c) => {
            const isActive = state.divisor === c.divisor;
            return (
              <motion.div
                key={c.divisor}
                layout
                initial={{ opacity: 0, scale: 0.7 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ type: "spring", stiffness: 300, damping: 24 }}
                className={clsx(
                  "flex h-11 w-11 flex-col items-center justify-center rounded-lg border-2 font-mono text-sm font-bold",
                  c.dividesEvenly
                    ? "border-accent-red bg-accent-red/20 text-text-primary shadow-[0_0_12px_rgba(239,68,68,0.5)]"
                    : isActive
                    ? "border-accent-cyan bg-accent-cyan/20 text-text-primary shadow-[0_0_10px_rgba(34,211,238,0.5)]"
                    : "border-accent-green/50 bg-accent-green/10 text-text-primary"
                )}
              >
                {c.divisor}
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      {state.isPrime !== null && (
        <div
          className={clsx(
            "rounded-lg border-2 px-3 py-2 text-sm font-semibold",
            state.isPrime
              ? "border-accent-green bg-accent-green/15 text-accent-green"
              : "border-accent-red bg-accent-red/15 text-accent-red"
          )}
        >
          {state.number} is {state.isPrime ? "prime ✓" : "not prime ✗"}
        </div>
      )}

      <div className="flex flex-wrap gap-3 border-t border-border-subtle pt-3 text-[11px] text-text-muted">
        <LegendItem color="border-accent-cyan bg-accent-cyan/20" label="Currently testing" />
        <LegendItem color="border-accent-green/50 bg-accent-green/10" label="Not a factor" />
        <LegendItem color="border-accent-red bg-accent-red/20" label="Factor found" />
      </div>
    </div>
  );
}

function LegendItem({ color, label }: { color: string; label: string }) {
  return (
    <span className="flex items-center gap-1.5">
      <span className={clsx("h-3 w-3 rounded border-2", color)} />
      {label}
    </span>
  );
}
