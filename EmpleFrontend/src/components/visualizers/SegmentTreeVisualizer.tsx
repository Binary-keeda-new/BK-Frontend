"use client";

import clsx from "clsx";
import type { SegmentTreeState, SegTreeNode } from "@/lib/topics/segment-tree/types";
import { resolveMovementEdge, trimLineToNodeEdges } from "./TreeVisualizer";

const SLOT_WIDTH = 86;
const ROW_HEIGHT = 74;
const NODE_SIZE = 56;

interface Pos {
  x: number;
  y: number;
}

function computeLayout(nodesById: Record<number, SegTreeNode>, rootId: number | null) {
  const positions: Record<number, Pos> = {};
  let leafCounter = 0;
  let maxDepth = 0;

  function assign(id: number, depth: number): number {
    maxDepth = Math.max(maxDepth, depth);
    const node = nodesById[id];
    if (node.left === null) {
      const x = leafCounter;
      leafCounter++;
      positions[id] = { x, y: depth };
      return x;
    }
    const lx = assign(node.left, depth + 1);
    const rx = assign(node.right!, depth + 1);
    const x = (lx + rx) / 2;
    positions[id] = { x, y: depth };
    return x;
  }

  if (rootId !== null && nodesById[rootId]) {
    assign(rootId, 0);
  }

  return { positions, leafCount: Math.max(leafCounter, 1), maxDepth };
}

const KIND_STYLES: Record<SegmentTreeState["highlightKind"], string> = {
  none: "border-border-subtle bg-bg-surface text-text-primary",
  active: "border-accent-cyan bg-accent-cyan/20 text-text-primary shadow-[0_0_12px_rgba(34,211,238,0.5)]",
  visit: "border-accent-purple bg-accent-purple/20 text-text-primary",
  new: "border-accent-green bg-accent-green/25 text-text-primary shadow-[0_0_14px_rgba(34,197,94,0.6)]",
  updated: "border-accent-orange bg-accent-orange/20 text-text-primary shadow-[0_0_12px_rgba(249,115,22,0.5)]",
  compare: "border-accent-pink bg-accent-pink/20 text-text-primary",
};

const KIND_STROKE: Record<SegmentTreeState["highlightKind"], string> = {
  none: "var(--border-subtle)",
  active: "var(--accent-cyan)",
  visit: "var(--accent-purple)",
  new: "var(--accent-green)",
  updated: "var(--accent-orange)",
  compare: "var(--accent-pink)",
};

export function SegmentTreeVisualizer({ state }: { state: SegmentTreeState | null }) {
  if (!state || state.rootId === null || !state.nodesById[state.rootId]) {
    return (
      <div className="flex h-40 items-center justify-center rounded-xl border border-dashed border-border-subtle text-sm text-text-muted">
        Build the segment tree to see it here.
      </div>
    );
  }

  const { positions, leafCount, maxDepth } = computeLayout(state.nodesById, state.rootId);
  const width = leafCount * SLOT_WIDTH;
  const height = (maxDepth + 1) * ROW_HEIGHT;
  const nodeIds = Object.keys(state.nodesById).map(Number);

  function pixel(id: number) {
    const p = positions[id];
    return { cx: p.x * SLOT_WIDTH + SLOT_WIDTH / 2, cy: p.y * ROW_HEIGHT + ROW_HEIGHT / 2 };
  }

  const movementEdge = resolveMovementEdge(state.nodesById, state.highlightIds);
  const movementStroke = KIND_STROKE[state.highlightKind];

  return (
    <div className="space-y-4">
      <div className="overflow-x-auto rounded-xl border border-border-subtle bg-bg-panel p-4">
        <div className="relative" style={{ width: Math.max(width, 280), height }}>
          <svg className="absolute inset-0" width={Math.max(width, 280)} height={height}>
            <defs>
              <marker id="segtree-movement-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 0 L 10 5 L 0 10 z" fill={movementStroke} />
              </marker>
            </defs>
            {nodeIds.map((id) => {
              const node = state.nodesById[id];
              const { cx: x1, cy: y1 } = pixel(id);
              return [node.left, node.right].filter((c): c is number => c !== null).map((childId) => {
                const { cx: x2, cy: y2 } = pixel(childId);
                const isMovement = movementEdge?.[0] === id && movementEdge[1] === childId;
                const coords = isMovement
                  ? trimLineToNodeEdges(x1, y1, x2, y2, NODE_SIZE / 2)
                  : { x1, y1, x2, y2 };
                return (
                  <line
                    key={`${id}-${childId}`}
                    {...coords}
                    stroke={isMovement ? movementStroke : "var(--border-subtle)"}
                    strokeWidth={isMovement ? 3 : 2}
                    markerEnd={isMovement ? "url(#segtree-movement-arrow)" : undefined}
                  />
                );
              });
            })}
          </svg>
          {nodeIds.map((id) => {
            const node = state.nodesById[id];
            const { cx, cy } = pixel(id);
            const highlighted = state.highlightIds.includes(id);
            return (
              <div
                key={id}
                className={clsx(
                  "absolute flex flex-col items-center justify-center rounded-lg border-2 text-center font-mono transition-colors",
                  highlighted ? KIND_STYLES[state.highlightKind] : KIND_STYLES.none
                )}
                style={{ left: cx - NODE_SIZE / 2, top: cy - NODE_SIZE / 2, width: NODE_SIZE, height: NODE_SIZE }}
              >
                <span className="text-[9px] text-text-muted">
                  [{node.lo},{node.hi}]
                </span>
                <span className="text-sm font-bold">{node.sum}</span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="flex flex-wrap items-end gap-2">
        {state.array.map((v, i) => {
          const inRange = state.queryRange && i >= state.queryRange[0] && i <= state.queryRange[1];
          return (
            <div key={i} className="flex flex-col items-center gap-1">
              <div
                className={clsx(
                  "flex h-10 w-10 items-center justify-center rounded-md border-2 font-mono text-sm font-bold",
                  inRange ? "border-accent-pink bg-accent-pink/15 text-text-primary" : "border-border-subtle bg-bg-surface text-text-primary"
                )}
              >
                {v}
              </div>
              <span className="text-[10px] text-text-muted">{i}</span>
            </div>
          );
        })}
      </div>

      {state.queryResult !== null && (
        <div className="rounded-lg bg-bg-panel px-3 py-2 text-sm text-text-secondary">
          Query result: <strong className="font-mono text-accent-cyan">{state.queryResult}</strong>
        </div>
      )}

      <div className="flex flex-wrap gap-3 border-t border-border-subtle pt-3 text-[11px] text-text-muted">
        <LegendItem colorClass="border-accent-cyan bg-accent-cyan/20" label="Active" />
        <LegendItem colorClass="border-accent-purple bg-accent-purple/20" label="Visiting / splitting" />
        <LegendItem colorClass="border-accent-pink bg-accent-pink/20" label="Partial overlap" />
        <LegendItem colorClass="border-accent-green bg-accent-green/25" label="New / built" />
        <LegendItem colorClass="border-accent-orange bg-accent-orange/20" label="Updated" />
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
