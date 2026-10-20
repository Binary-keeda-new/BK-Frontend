"use client";

import { motion } from "framer-motion";
import clsx from "clsx";
import type { TwoMissingState } from "@/lib/topics/two-missing-numbers/types";

export function TwoMissingVisualizer({ state }: { state: TwoMissingState | null }) {
  if (!state || state.sequence.length === 0) {
    return (
      <div className="flex h-40 items-center justify-center rounded-xl border border-dashed border-border-subtle text-sm text-text-muted">
        Enter an array of 1..n with two numbers missing.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {state.sequence.map((item, i) => (
          <motion.div
            key={i}
            layout
            className={clsx(
              "flex h-10 w-10 items-center justify-center rounded-lg border-2 font-mono text-xs font-bold",
              state.processedIndex === i
                ? "border-brand bg-brand/20 text-text-primary shadow-[0_0_10px_rgba(244,88,31,0.5)]"
                : item.source === "array"
                ? "border-accent-purple/50 bg-accent-purple/10 text-text-primary"
                : "border-border-subtle bg-bg-surface text-text-primary"
            )}
            title={item.source === "range" ? "from 1..n" : "from the array"}
          >
            {item.value}
          </motion.div>
        ))}
      </div>

      <div className="flex flex-wrap gap-4 text-xs text-text-secondary">
        <span>
          x ^ y (so far): <strong className="font-mono text-text-primary">{state.xorAll}</strong>
        </span>
        {state.diffBit !== null && (
          <span>
            Diff bit: <strong className="font-mono text-brand">{state.diffBit}</strong>
          </span>
        )}
        {state.phase === "partition" || state.phase === "done" ? (
          <>
            <span>
              x: <strong className="font-mono text-accent-cyan">{state.x}</strong>
            </span>
            <span>
              y: <strong className="font-mono text-accent-green">{state.y}</strong>
            </span>
          </>
        ) : null}
      </div>

      {state.phase === "done" && (
        <div className="rounded-lg border border-accent-green/40 bg-accent-green/10 px-3 py-2 text-sm text-text-primary">
          Missing numbers:{" "}
          <strong className="font-mono text-accent-green">
            {state.x}, {state.y}
          </strong>
        </div>
      )}
    </div>
  );
}
