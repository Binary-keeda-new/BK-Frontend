"use client";

import { motion } from "framer-motion";
import clsx from "clsx";
import type { BinarySearchState } from "@/lib/topics/binary-search/types";

interface BinarySearchVisualizerProps {
  state: BinarySearchState | null;
}

export function BinarySearchVisualizer({ state }: BinarySearchVisualizerProps) {
  if (!state) {
    return (
      <div className="flex h-40 items-center justify-center rounded-xl border border-dashed border-border-subtle text-sm text-text-muted">
        Enter a sorted array and a target to search for.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        {state.array.map((value, i) => {
          const inRange = i >= state.left && i <= state.right;
          const isMid = state.mid === i;
          const isFound = state.foundIndex === i;
          return (
            <motion.div key={i} layout className="flex flex-col items-center gap-1">
              <div
                className={clsx(
                  "flex h-12 w-12 items-center justify-center rounded-lg border-2 font-mono text-sm font-bold sm:h-14 sm:w-14",
                  isFound
                    ? "border-accent-green bg-accent-green/25 shadow-[0_0_14px_rgba(34,197,94,0.6)]"
                    : isMid
                    ? "border-accent-cyan bg-accent-cyan/20 shadow-[0_0_12px_rgba(34,211,238,0.5)]"
                    : inRange
                    ? "border-border-subtle bg-bg-surface text-text-primary"
                    : "border-border-subtle/40 bg-transparent text-text-muted opacity-40"
                )}
              >
                {value}
              </div>
              <span className="text-[10px] font-semibold text-text-muted">{i}</span>
              <div className="h-4 text-[10px] font-bold">
                {state.mid === i && <span className="text-accent-cyan">mid</span>}
                {state.left === i && state.mid !== i && <span className="text-accent-pink">L</span>}
                {state.right === i && state.mid !== i && <span className="text-accent-orange">R</span>}
              </div>
            </motion.div>
          );
        })}
      </div>

      <div className="flex flex-wrap gap-4 text-xs text-text-secondary">
        <span>
          Target: <strong className="text-text-primary">{state.target}</strong>
        </span>
        <span>
          Window: <strong className="text-text-primary">[{state.left}, {state.right}]</strong>
        </span>
        {state.found === true && <span className="font-semibold text-accent-green">Found at index {state.foundIndex}</span>}
        {state.found === false && <span className="font-semibold text-accent-red">Not found</span>}
      </div>

      <div className="flex flex-wrap gap-3 border-t border-border-subtle pt-3 text-[11px] text-text-muted">
        <LegendItem colorClass="border-accent-cyan bg-accent-cyan/20" label="Middle (mid)" />
        <LegendItem colorClass="border-border-subtle bg-bg-surface" label="In search window" />
        <LegendItem colorClass="border-border-subtle/40 opacity-40" label="Discarded" />
        <LegendItem colorClass="border-accent-green bg-accent-green/25" label="Found" />
      </div>
    </div>
  );
}

function LegendItem({ colorClass, label }: { colorClass: string; label: string }) {
  return (
    <span className="flex items-center gap-1.5">
      <span className={clsx("h-3 w-3 rounded border-2", colorClass)} />
      {label}
    </span>
  );
}
