"use client";

import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, GitBranch } from "lucide-react";
import clsx from "clsx";
import type { LoopState } from "@/lib/topics/detect-remove-loop-ll/types";

interface Arc {
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
  dipY: number;
}

const ARC_PADDING = 56;

export function LoopDetectionVisualizer({ state }: { state: LoopState | null }) {
  const rowRef = useRef<HTMLDivElement>(null);
  const nodeRefs = useRef<Map<number, HTMLDivElement>>(new Map());
  const [arc, setArc] = useState<Arc | null>(null);

  const loopToIndex = state?.loopToIndex ?? null;

  useEffect(() => {
    function recompute() {
      const nodes = state?.nodes ?? [];
      if (loopToIndex === null || nodes.length === 0 || !rowRef.current) {
        setArc(null);
        return;
      }
      const lastNode = nodes[nodes.length - 1];
      const targetNode = nodes[loopToIndex];
      const fromEl = nodeRefs.current.get(lastNode.id);
      const toEl = nodeRefs.current.get(targetNode.id);
      if (!fromEl || !toEl) {
        setArc(null);
        return;
      }
      const rowRect = rowRef.current.getBoundingClientRect();
      const fromRect = fromEl.getBoundingClientRect();
      const toRect = toEl.getBoundingClientRect();
      setArc({
        fromX: fromRect.left + fromRect.width / 2 - rowRect.left,
        fromY: fromRect.bottom - rowRect.top,
        toX: toRect.left + toRect.width / 2 - rowRect.left,
        toY: toRect.bottom - rowRect.top,
        dipY: rowRect.height + ARC_PADDING - 16,
      });
    }
    recompute();
    window.addEventListener("resize", recompute);
    return () => window.removeEventListener("resize", recompute);
  }, [loopToIndex, state]);

  if (!state) {
    return (
      <div className="flex h-40 items-center justify-center rounded-xl border border-dashed border-border-subtle text-sm text-text-muted">
        Build a list, optionally with a loop, to begin.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div
        className="relative overflow-x-auto overflow-y-visible pb-2"
        style={{ paddingBottom: loopToIndex !== null ? ARC_PADDING : undefined }}
      >
        <div ref={rowRef} className="relative flex w-max items-center gap-1">
          {state.nodes.map((node, i) => {
            const isSlow = state.slowIndex === i;
            const isFast = state.fastIndex === i;
            const isStart = state.loopStartIndex === i;
            const isLast = i === state.nodes.length - 1;
            let style = "border-border-subtle bg-bg-surface";
            if (isStart) style = "border-accent-green bg-accent-green/25 shadow-[0_0_12px_rgba(34,197,94,0.6)]";
            else if (isSlow && isFast) style = "border-brand bg-brand/25 shadow-[0_0_12px_rgba(244,88,31,0.6)]";
            else if (isSlow) style = "border-accent-purple bg-accent-purple/20";
            else if (isFast) style = "border-accent-cyan bg-accent-cyan/20";

            return (
              <motion.div key={node.id} layout className="flex shrink-0 items-center gap-1">
                <div className="flex flex-col items-center gap-0.5">
                  <div
                    ref={(el) => {
                      if (el) nodeRefs.current.set(node.id, el);
                      else nodeRefs.current.delete(node.id);
                    }}
                    className={clsx(
                      "flex h-11 w-11 items-center justify-center rounded-lg border-2 font-mono text-sm font-bold text-text-primary",
                      style
                    )}
                  >
                    {node.value}
                  </div>
                  <div className="flex h-3 gap-1 text-[9px] font-bold">
                    {isSlow && <span className="text-accent-purple">S</span>}
                    {isFast && <span className="text-accent-cyan">F</span>}
                  </div>
                </div>
                {!isLast && <ArrowRight size={14} className="shrink-0 text-text-muted" />}
                {isLast && loopToIndex === null && (
                  <span className="ml-1 shrink-0 rounded-md bg-bg-surface px-2 py-1 text-[10px] font-bold text-accent-orange">NULL</span>
                )}
              </motion.div>
            );
          })}

          <svg
            className="pointer-events-none absolute left-0 top-0 overflow-visible"
            width="100%"
            height="100%"
            aria-hidden="true"
          >
            <defs>
              <marker id="loop-arrowhead" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
                <path d="M0,0 L8,4 L0,8 Z" className="fill-accent-red" />
              </marker>
            </defs>
            <AnimatePresence>
              {arc && (
                <motion.path
                  key="loop-arc"
                  d={`M ${arc.fromX} ${arc.fromY} C ${arc.fromX} ${arc.dipY}, ${arc.toX} ${arc.dipY}, ${arc.toX} ${arc.toY}`}
                  fill="none"
                  strokeWidth={2}
                  strokeDasharray="5 4"
                  className="stroke-accent-red"
                  markerEnd="url(#loop-arrowhead)"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.4, ease: "easeInOut" }}
                />
              )}
            </AnimatePresence>
          </svg>
        </div>
      </div>

      <div
        className={clsx(
          "flex items-center gap-2 rounded-lg border px-3 py-2 text-xs",
          state.loopToIndex !== null ? "border-accent-red/40 bg-accent-red/10 text-accent-red" : "border-border-subtle bg-bg-panel text-text-muted"
        )}
      >
        <GitBranch size={14} />
        {state.loopToIndex !== null
          ? `Last node's next points back to node ${state.loopToIndex} (value ${state.nodes[state.loopToIndex]?.value}) — a loop! Follow the dashed red arrow.`
          : "Last node's next is null — no loop."}
      </div>

      <div className="flex flex-wrap gap-3 border-t border-border-subtle pt-3 text-[11px] text-text-muted">
        <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded border-2 border-accent-purple bg-accent-purple/20" /> Slow</span>
        <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded border-2 border-accent-cyan bg-accent-cyan/20" /> Fast</span>
        <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded border-2 border-brand bg-brand/25" /> Met</span>
        <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded border-2 border-accent-green bg-accent-green/25" /> Loop start</span>
        <span className="flex items-center gap-1.5"><span className="h-0.5 w-4 border-t-2 border-dashed border-accent-red" /> Loop-back pointer</span>
      </div>
    </div>
  );
}
