"use client";

import { motion } from "framer-motion";
import clsx from "clsx";
import type { MajorityElementState } from "@/lib/topics/majority-element/types";

export function MajorityElementVisualizer({ state }: { state: MajorityElementState | null }) {
  if (!state || state.array.length === 0) {
    return (
      <div className="flex h-40 items-center justify-center rounded-xl border border-dashed border-border-subtle text-sm text-text-muted">
        Enter an array to search for a majority element.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {state.array.map((v, i) => {
          const isCurrent = state.currentIndex === i;
          const isCandidateValue = state.candidate === v;
          let style = "border-border-subtle bg-bg-surface text-text-primary";
          if (isCandidateValue) style = "border-accent-purple/60 bg-accent-purple/10 text-text-primary";
          if (isCurrent) style = "border-brand bg-brand/20 text-text-primary shadow-[0_0_10px_rgba(244,88,31,0.5)]";
          return (
            <motion.div key={i} layout className={clsx("flex h-11 w-11 items-center justify-center rounded-lg border-2 font-mono text-sm font-bold", style)}>
              {v}
            </motion.div>
          );
        })}
      </div>

      <div className="flex flex-wrap gap-4 text-xs text-text-secondary">
        <span>
          Candidate: <strong className="font-mono text-accent-purple">{state.candidate ?? "—"}</strong>
        </span>
        <span>
          Count: <strong className="font-mono text-brand">{state.count}</strong>
        </span>
        {state.actualCount !== null && (
          <span>
            Actual occurrences: <strong className="font-mono text-text-primary">{state.actualCount}</strong> / {state.array.length}
          </span>
        )}
      </div>

      {state.hasMajority !== null && (
        <div
          className={clsx(
            "rounded-lg border px-3 py-2 text-sm text-text-primary",
            state.hasMajority ? "border-accent-green/40 bg-accent-green/10" : "border-accent-red/40 bg-accent-red/10"
          )}
        >
          {state.hasMajority ? (
            <>
              Majority element: <strong className="font-mono text-accent-green">{state.candidate}</strong>
            </>
          ) : (
            "No majority element exists."
          )}
        </div>
      )}
    </div>
  );
}
