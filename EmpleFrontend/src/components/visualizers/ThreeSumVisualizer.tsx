"use client";

import { motion } from "framer-motion";
import clsx from "clsx";
import type { ThreeSumState } from "@/lib/topics/three-sum/types";

export function ThreeSumVisualizer({ state }: { state: ThreeSumState | null }) {
  if (!state || state.sorted.length === 0) {
    return (
      <div className="flex h-40 items-center justify-center rounded-xl border border-dashed border-border-subtle text-sm text-text-muted">
        Enter an array to begin.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {state.sorted.map((v, idx) => {
          const isI = state.i === idx;
          const isLeft = state.left === idx;
          const isRight = state.right === idx;
          let cls = "border-border-subtle bg-bg-surface text-text-primary";
          if (isI) cls = "border-brand bg-brand/20 text-text-primary shadow-[0_0_12px_rgba(244,88,31,0.5)]";
          else if (isLeft) cls = "border-accent-cyan bg-accent-cyan/20 text-text-primary shadow-[0_0_12px_rgba(34,211,238,0.5)]";
          else if (isRight) cls = "border-accent-pink bg-accent-pink/20 text-text-primary shadow-[0_0_12px_rgba(236,72,153,0.5)]";
          return (
            <motion.div key={idx} layout className="flex flex-col items-center gap-1">
              <div className={clsx("flex h-12 w-12 items-center justify-center rounded-lg border-2 font-mono text-base font-bold", cls)}>{v}</div>
              <span className="text-[9px] font-bold">
                {isI ? <span className="text-brand">i</span> : isLeft ? <span className="text-accent-cyan">L</span> : isRight ? <span className="text-accent-pink">R</span> : " "}
              </span>
            </motion.div>
          );
        })}
      </div>

      <div>
        <div className="mb-1 text-xs font-semibold text-text-muted">Triplets found</div>
        <div className="flex flex-wrap gap-2">
          {state.triplets.length === 0 && <span className="text-xs text-text-muted">(none yet)</span>}
          {state.triplets.map((t, i) => (
            <span key={i} className="rounded-full border-2 border-accent-green bg-accent-green/20 px-3 py-1.5 font-mono text-xs font-bold text-text-primary">
              ({t[0]}, {t[1]}, {t[2]})
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
