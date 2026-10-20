"use client";

import { motion } from "framer-motion";
import { ArrowRight, GitBranch } from "lucide-react";
import clsx from "clsx";
import type { LoopState } from "@/lib/topics/detect-remove-loop-ll/types";

export function LoopDetectionVisualizer({ state }: { state: LoopState | null }) {
  if (!state) {
    return (
      <div className="flex h-40 items-center justify-center rounded-xl border border-dashed border-border-subtle text-sm text-text-muted">
        Build a list, optionally with a loop, to begin.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-1">
        {state.nodes.map((node, i) => {
          const isSlow = state.slowIndex === i;
          const isFast = state.fastIndex === i;
          const isStart = state.loopStartIndex === i;
          let style = "border-border-subtle bg-bg-surface";
          if (isStart) style = "border-accent-green bg-accent-green/25 shadow-[0_0_12px_rgba(34,197,94,0.6)]";
          else if (isSlow && isFast) style = "border-brand bg-brand/25 shadow-[0_0_12px_rgba(244,88,31,0.6)]";
          else if (isSlow) style = "border-accent-purple bg-accent-purple/20";
          else if (isFast) style = "border-accent-cyan bg-accent-cyan/20";

          return (
            <motion.div key={node.id} layout className="flex items-center gap-1">
              <div className="flex flex-col items-center gap-0.5">
                <div className={clsx("flex h-11 w-11 items-center justify-center rounded-lg border-2 font-mono text-sm font-bold text-text-primary", style)}>
                  {node.value}
                </div>
                <div className="flex h-3 gap-1 text-[9px] font-bold">
                  {isSlow && <span className="text-accent-purple">S</span>}
                  {isFast && <span className="text-accent-cyan">F</span>}
                </div>
              </div>
              {i < state.nodes.length - 1 && <ArrowRight size={14} className="text-text-muted" />}
            </motion.div>
          );
        })}
      </div>

      <div
        className={clsx(
          "flex items-center gap-2 rounded-lg border px-3 py-2 text-xs",
          state.loopToIndex !== null ? "border-accent-red/40 bg-accent-red/10 text-accent-red" : "border-border-subtle bg-bg-panel text-text-muted"
        )}
      >
        <GitBranch size={14} />
        {state.loopToIndex !== null
          ? `Last node's next points back to node ${state.loopToIndex} (value ${state.nodes[state.loopToIndex]?.value}) — a loop!`
          : "Last node's next is null — no loop."}
      </div>

      <div className="flex flex-wrap gap-3 border-t border-border-subtle pt-3 text-[11px] text-text-muted">
        <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded border-2 border-accent-purple bg-accent-purple/20" /> Slow</span>
        <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded border-2 border-accent-cyan bg-accent-cyan/20" /> Fast</span>
        <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded border-2 border-brand bg-brand/25" /> Met</span>
        <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded border-2 border-accent-green bg-accent-green/25" /> Loop start</span>
      </div>
    </div>
  );
}
