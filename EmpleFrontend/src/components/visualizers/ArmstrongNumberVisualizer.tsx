"use client";

import { motion } from "framer-motion";
import clsx from "clsx";
import type { ArmstrongState } from "@/lib/topics/armstrong-number/types";

export function ArmstrongNumberVisualizer({ state }: { state: ArmstrongState | null }) {
  if (!state) {
    return (
      <div className="flex h-40 items-center justify-center rounded-xl border border-dashed border-border-subtle text-sm text-text-muted">
        Enter a number and run check-armstrong(n).
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="rounded-lg bg-bg-panel px-3 py-2 text-sm text-text-secondary">
        Testing n = <strong className="font-mono text-accent-cyan">{state.number}</strong>
        {state.power > 0 && (
          <span className="ml-2 text-text-muted">
            ({state.digits.length} digit{state.digits.length === 1 ? "" : "s"}, power = {state.power})
          </span>
        )}
      </div>

      <div className="flex flex-wrap gap-3">
        {state.digits.map((d, i) => {
          const computed = i < state.computedTerms.length;
          const isActive = computed && i === state.computedTerms.length - 1 && state.isArmstrong === null;
          return (
            <motion.div key={i} layout className="flex flex-col items-center gap-1">
              <div
                className={clsx(
                  "flex h-11 w-11 items-center justify-center rounded-lg border-2 font-mono text-sm font-bold",
                  isActive
                    ? "border-accent-cyan bg-accent-cyan/20 text-text-primary shadow-[0_0_10px_rgba(34,211,238,0.5)]"
                    : computed
                    ? "border-accent-green/50 bg-accent-green/10 text-text-primary"
                    : "border-border-subtle bg-bg-surface text-text-primary"
                )}
              >
                {d}
              </div>
              <span className="text-[9px] font-semibold text-text-muted">
                {computed ? `${d}^${state.power}=${state.computedTerms[i]}` : " "}
              </span>
            </motion.div>
          );
        })}
      </div>

      {state.computedTerms.length > 0 && (
        <div className="rounded-lg bg-bg-panel px-3 py-2 text-sm text-text-secondary">
          Running sum: <strong className="font-mono text-accent-cyan">{state.sum}</strong>
        </div>
      )}

      {state.isArmstrong !== null && (
        <div
          className={clsx(
            "rounded-lg border-2 px-3 py-2 text-sm font-semibold",
            state.isArmstrong
              ? "border-accent-green bg-accent-green/15 text-accent-green"
              : "border-accent-red bg-accent-red/15 text-accent-red"
          )}
        >
          sum ({state.sum}) {state.isArmstrong ? "=" : "≠"} n ({state.number}) — {state.number} is{" "}
          {state.isArmstrong ? "an Armstrong number ✓" : "not an Armstrong number ✗"}
        </div>
      )}
    </div>
  );
}
