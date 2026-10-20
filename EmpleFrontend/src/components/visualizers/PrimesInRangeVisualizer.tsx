"use client";

import { motion } from "framer-motion";
import clsx from "clsx";
import type { PrimesInRangeState } from "@/lib/topics/primes-in-range/types";

export function PrimesInRangeVisualizer({ state }: { state: PrimesInRangeState | null }) {
  if (!state || state.sieve.length === 0) {
    return (
      <div className="flex h-40 items-center justify-center rounded-xl border border-dashed border-border-subtle text-sm text-text-muted">
        Enter a range [L, R] with R ≤ 100.
      </div>
    );
  }

  const nums = Array.from({ length: state.limit - 1 }, (_, i) => i + 2);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-1.5">
        {nums.map((num) => {
          const marked = state.sieve[num];
          const inRange = num >= state.l && num <= state.r;
          const isCurrentPrime = state.currentPrime === num;
          const isMarking = state.markingMultiple === num;
          const isExtracted = state.primesInRange.includes(num);

          let style = marked ? "border-border-subtle/40 bg-transparent text-text-muted opacity-40 line-through" : "border-border-subtle bg-bg-surface text-text-primary";
          if (isCurrentPrime) style = "border-brand bg-brand/20 text-text-primary shadow-[0_0_10px_rgba(244,88,31,0.5)]";
          if (isMarking) style = "border-accent-red bg-accent-red/20 text-text-primary";
          if (isExtracted) style = "border-accent-green bg-accent-green/25 text-text-primary shadow-[0_0_10px_rgba(34,197,94,0.5)]";

          return (
            <motion.div
              key={num}
              layout
              className={clsx(
                "flex h-9 w-9 items-center justify-center rounded-md border-2 font-mono text-xs font-bold",
                style,
                inRange && !marked && !isExtracted && "ring-1 ring-accent-purple/50"
              )}
            >
              {num}
            </motion.div>
          );
        })}
      </div>

      <div className="text-xs text-text-secondary">
        Primes found in [{state.l}, {state.r}]:{" "}
        <strong className="font-mono text-accent-green">
          {state.primesInRange.length > 0 ? state.primesInRange.join(", ") : "—"}
        </strong>
      </div>
    </div>
  );
}
