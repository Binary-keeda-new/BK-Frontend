"use client";

import { motion } from "framer-motion";
import clsx from "clsx";
import type { HeapState } from "@/lib/topics/heap/types";
import { trimLineToNodeEdges } from "./TreeVisualizer";

const ROW_HEIGHT = 64;
const NODE_SIZE = 40;

function depthOf(i: number): number {
  return Math.floor(Math.log2(i + 1));
}

const KIND_FILL: Record<HeapState["highlightKind"], string> = {
  none: "border-border-subtle bg-bg-surface",
  active: "border-accent-cyan bg-accent-cyan/20 shadow-[0_0_12px_rgba(34,211,238,0.5)]",
  compare: "border-accent-purple bg-accent-purple/20",
  swap: "border-accent-orange bg-accent-orange/20 shadow-[0_0_12px_rgba(249,115,22,0.5)]",
  new: "border-accent-green bg-accent-green/25 shadow-[0_0_14px_rgba(34,197,94,0.6)]",
  removed: "border-accent-red bg-accent-red/20",
};

const KIND_STROKE: Record<HeapState["highlightKind"], string> = {
  none: "var(--border-subtle)",
  active: "var(--accent-cyan)",
  compare: "var(--accent-purple)",
  swap: "var(--accent-orange)",
  new: "var(--accent-green)",
  removed: "var(--accent-red)",
};

function heapParent(i: number): number | null {
  return i > 0 ? Math.floor((i - 1) / 2) : null;
}

/** Same idea as the tree visualizers' resolveMovementEdge, but for an
 * array-backed implicit heap tree (parent = (i-1)/2) instead of a
 * nodesById map. */
function resolveHeapMovementEdge(highlightIndices: number[]): [number, number] | null {
  if (highlightIndices.length === 1) {
    const i = highlightIndices[0];
    const p = heapParent(i);
    return p !== null ? [p, i] : null;
  }
  if (highlightIndices.length === 2) {
    const [a, b] = highlightIndices;
    if (heapParent(b) === a) return [a, b];
    if (heapParent(a) === b) return [b, a];
  }
  return null;
}

export function HeapVisualizer({ state }: { state: HeapState | null }) {
  if (!state) {
    return (
      <div className="flex h-40 items-center justify-center rounded-xl border border-dashed border-border-subtle text-sm text-text-muted">
        Insert a value or build a heap to begin.
      </div>
    );
  }

  const { heap } = state;
  const maxDepth = heap.length > 0 ? depthOf(heap.length - 1) : 0;
  const width = Math.max(heap.length, 1) * 56;
  const height = (maxDepth + 1) * ROW_HEIGHT + NODE_SIZE;

  const positions = heap.map((_, i) => {
    const depth = depthOf(i);
    const rowStart = 2 ** depth - 1;
    const rowWidth = 2 ** depth;
    const posInRow = i - rowStart;
    const x = ((posInRow + 0.5) / rowWidth) * width;
    const y = depth * ROW_HEIGHT + NODE_SIZE / 2;
    return { x, y };
  });

  return (
    <div className="space-y-5">
      <div>
        <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-text-muted">Tree view</p>
        <div className="overflow-x-auto rounded-xl border border-border-subtle bg-bg-panel p-4">
          {heap.length === 0 ? (
            <div className="flex h-24 items-center justify-center text-xs text-text-muted">Heap is empty</div>
          ) : (
            <div className="relative" style={{ width, height }}>
              <svg className="absolute inset-0" width={width} height={height}>
                <defs>
                  <marker id="heap-movement-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                    <path d="M 0 0 L 10 5 L 0 10 z" fill={KIND_STROKE[state.highlightKind]} />
                  </marker>
                </defs>
                {heap.map((_, i) => {
                  const left = 2 * i + 1;
                  const right = 2 * i + 2;
                  const movementEdge = resolveHeapMovementEdge(state.highlightIndices);
                  const movementStroke = KIND_STROKE[state.highlightKind];
                  return (
                    <g key={i}>
                      {left < heap.length && (() => {
                        const isMovement = movementEdge?.[0] === i && movementEdge[1] === left;
                        const coords = isMovement
                          ? trimLineToNodeEdges(positions[i].x, positions[i].y, positions[left].x, positions[left].y, NODE_SIZE / 2)
                          : { x1: positions[i].x, y1: positions[i].y, x2: positions[left].x, y2: positions[left].y };
                        return (
                          <line
                            {...coords}
                            stroke={isMovement ? movementStroke : "var(--border-subtle)"}
                            strokeWidth={isMovement ? 3 : 2}
                            markerEnd={isMovement ? "url(#heap-movement-arrow)" : undefined}
                          />
                        );
                      })()}
                      {right < heap.length && (() => {
                        const isMovement = movementEdge?.[0] === i && movementEdge[1] === right;
                        const coords = isMovement
                          ? trimLineToNodeEdges(positions[i].x, positions[i].y, positions[right].x, positions[right].y, NODE_SIZE / 2)
                          : { x1: positions[i].x, y1: positions[i].y, x2: positions[right].x, y2: positions[right].y };
                        return (
                          <line
                            {...coords}
                            stroke={isMovement ? movementStroke : "var(--border-subtle)"}
                            strokeWidth={isMovement ? 3 : 2}
                            markerEnd={isMovement ? "url(#heap-movement-arrow)" : undefined}
                          />
                        );
                      })()}
                    </g>
                  );
                })}
              </svg>
              {heap.map((value, i) => {
                const highlighted = state.highlightIndices.includes(i);
                return (
                  <motion.div
                    key={i}
                    layout
                    className={clsx(
                      "absolute flex items-center justify-center rounded-full border-2 font-mono text-sm font-bold text-text-primary",
                      highlighted ? KIND_FILL[state.highlightKind] : KIND_FILL.none
                    )}
                    style={{
                      width: NODE_SIZE,
                      height: NODE_SIZE,
                      left: positions[i].x - NODE_SIZE / 2,
                      top: positions[i].y - NODE_SIZE / 2,
                    }}
                    transition={{ type: "spring", stiffness: 300, damping: 26 }}
                  >
                    {value}
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <div>
        <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-text-muted">Array view</p>
        <div className="flex flex-wrap gap-2">
          {heap.map((value, i) => {
            const highlighted = state.highlightIndices.includes(i);
            return (
              <motion.div key={i} layout className="flex flex-col items-center gap-1">
                <div
                  className={clsx(
                    "flex h-11 w-11 items-center justify-center rounded-lg border-2 font-mono text-sm font-bold",
                    highlighted ? KIND_FILL[state.highlightKind] : KIND_FILL.none
                  )}
                >
                  {value}
                </div>
                <span className="text-[10px] text-text-muted">{i}</span>
              </motion.div>
            );
          })}
          {heap.length === 0 && <span className="text-xs text-text-muted">empty</span>}
        </div>
      </div>

      <div className="flex flex-wrap gap-3 border-t border-border-subtle pt-3 text-[11px] text-text-muted">
        <LegendItem colorClass="border-accent-purple bg-accent-purple/20" label="Comparing" />
        <LegendItem colorClass="border-accent-orange bg-accent-orange/20" label="Swapping" />
        <LegendItem colorClass="border-accent-green bg-accent-green/25" label="New / settled" />
        <LegendItem colorClass="border-accent-red bg-accent-red/20" label="Removed" />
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
