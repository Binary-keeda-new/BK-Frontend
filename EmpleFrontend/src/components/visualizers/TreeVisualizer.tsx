"use client";

import { motion } from "framer-motion";
import clsx from "clsx";

export interface TreeVisNode {
  id: number;
  value: number;
  left: number | null;
  right: number | null;
}

export type TreeHighlightKind = "none" | "active" | "compare" | "new" | "removed" | "found";

export const ROW_HEIGHT = 70;
export const NODE_SIZE = 44;
export const COL_WIDTH = 64;

const KIND_FILL: Record<TreeHighlightKind, string> = {
  none: "border-border-subtle bg-bg-surface",
  active: "border-accent-cyan bg-accent-cyan/20 shadow-[0_0_12px_rgba(34,211,238,0.5)]",
  compare: "border-accent-purple bg-accent-purple/20",
  new: "border-brand bg-brand/20 shadow-[0_0_14px_rgba(244,88,31,0.6)]",
  removed: "border-accent-red bg-accent-red/20",
  found: "border-accent-green bg-accent-green/30 shadow-[0_0_16px_rgba(34,197,94,0.7)]",
};

/** Arrow/edge stroke color used for the "movement" edge — the one leading
 * into whichever node(s) the current step highlights. */
const KIND_STROKE: Record<TreeHighlightKind, string> = {
  none: "var(--border-subtle)",
  active: "var(--accent-cyan)",
  compare: "var(--accent-purple)",
  new: "var(--brand)",
  removed: "var(--accent-red)",
  found: "var(--accent-green)",
};

/** Given the current step's highlighted node id(s), figures out which single
 * parent→child edge represents "the move just made" (e.g. descending from a
 * node to its left/right child, or attaching a new node), purely from the
 * tree's own shape — no extra engine/page wiring needed. Returns null when
 * the highlight doesn't resolve to exactly one edge (root-only, 0, or >2
 * unrelated ids), in which case no edge gets arrow treatment. */
export function resolveMovementEdge<T extends { id: number; left: number | null; right: number | null }>(
  nodesById: Record<number, T>,
  highlightIds: number[]
): [number, number] | null {
  const parentOf: Record<number, number> = {};
  for (const node of Object.values(nodesById)) {
    if (node.left !== null) parentOf[node.left] = node.id;
    if (node.right !== null) parentOf[node.right] = node.id;
  }

  if (highlightIds.length === 1) {
    const id = highlightIds[0];
    const parent = parentOf[id];
    return parent !== undefined ? [parent, id] : null;
  }
  if (highlightIds.length === 2) {
    const [a, b] = highlightIds;
    if (parentOf[b] === a) return [a, b];
    if (parentOf[a] === b) return [b, a];
  }
  return null;
}

interface Pos {
  x: number;
  y: number;
}

/** Pulls both ends of a center-to-center line in by `r` so an arrowhead
 * drawn at the end isn't hidden underneath the (opaque, higher z-order)
 * node circle it's pointing at. */
export function trimLineToNodeEdges(x1: number, y1: number, x2: number, y2: number, r: number) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const dist = Math.sqrt(dx * dx + dy * dy) || 1;
  const ux = dx / dist;
  const uy = dy / dist;
  return { x1: x1 + ux * r, y1: y1 + uy * r, x2: x2 - ux * r, y2: y2 - uy * r };
}

function computeLayout(nodesById: Record<number, TreeVisNode>, rootId: number | null) {
  const positions: Record<number, Pos> = {};
  let counter = 0;

  function visit(id: number | null, depth: number) {
    if (id === null) return;
    const node = nodesById[id];
    if (!node) return;
    visit(node.left, depth + 1);
    positions[id] = { x: counter * COL_WIDTH, y: depth * ROW_HEIGHT };
    counter++;
    visit(node.right, depth + 1);
  }

  visit(rootId, 0);
  return { positions, width: Math.max(counter * COL_WIDTH, COL_WIDTH) };
}

interface TreeVisualizerProps {
  nodesById: Record<number, TreeVisNode> | null;
  rootId: number | null;
  highlightIds?: number[];
  highlightKind?: TreeHighlightKind;
  /** Optional small annotation rendered above each node (e.g. a computed height). */
  labels?: Record<number, string | number>;
  emptyMessage?: string;
  rootLabel?: string;
}

export function TreeVisualizer({
  nodesById,
  rootId,
  highlightIds = [],
  highlightKind = "none",
  labels,
  emptyMessage = "Insert a value to build the tree.",
  rootLabel = "ROOT",
}: TreeVisualizerProps) {
  if (!nodesById || rootId === null) {
    return (
      <div className="flex h-40 items-center justify-center rounded-xl border border-dashed border-border-subtle text-sm text-text-muted">
        {emptyMessage}
      </div>
    );
  }

  const { positions, width } = computeLayout(nodesById, rootId);
  const maxDepth = Object.values(positions).reduce((m, p) => Math.max(m, p.y), 0);
  const height = maxDepth + ROW_HEIGHT;
  const movementEdge = resolveMovementEdge(nodesById, highlightIds);
  const movementStroke = KIND_STROKE[highlightKind];

  return (
    <div className="overflow-x-auto rounded-xl border border-border-subtle bg-bg-panel p-4">
      <div className="relative" style={{ width: width + NODE_SIZE, height: height + NODE_SIZE + 16 }}>
        <svg className="absolute inset-0" width={width + NODE_SIZE} height={height + NODE_SIZE}>
          <defs>
            <marker
              id="tree-movement-arrow"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 0 L 10 5 L 0 10 z" fill={movementStroke} />
            </marker>
          </defs>
          {Object.entries(nodesById).map(([idStr, node]) => {
            const id = Number(idStr);
            const pos = positions[id];
            if (!pos) return null;
            return (
              <g key={id}>
                {node.left !== null && positions[node.left] && (() => {
                  const isMovement = movementEdge?.[0] === id && movementEdge[1] === node.left;
                  const cx1 = pos.x + NODE_SIZE / 2;
                  const cy1 = pos.y + NODE_SIZE / 2;
                  const cx2 = positions[node.left].x + NODE_SIZE / 2;
                  const cy2 = positions[node.left].y + NODE_SIZE / 2;
                  const coords = isMovement ? trimLineToNodeEdges(cx1, cy1, cx2, cy2, NODE_SIZE / 2) : { x1: cx1, y1: cy1, x2: cx2, y2: cy2 };
                  return (
                    <line
                      {...coords}
                      stroke={isMovement ? movementStroke : "var(--border-subtle)"}
                      strokeWidth={isMovement ? 3 : 2}
                      markerEnd={isMovement ? "url(#tree-movement-arrow)" : undefined}
                    />
                  );
                })()}
                {node.right !== null && positions[node.right] && (() => {
                  const isMovement = movementEdge?.[0] === id && movementEdge[1] === node.right;
                  const cx1 = pos.x + NODE_SIZE / 2;
                  const cy1 = pos.y + NODE_SIZE / 2;
                  const cx2 = positions[node.right].x + NODE_SIZE / 2;
                  const cy2 = positions[node.right].y + NODE_SIZE / 2;
                  const coords = isMovement ? trimLineToNodeEdges(cx1, cy1, cx2, cy2, NODE_SIZE / 2) : { x1: cx1, y1: cy1, x2: cx2, y2: cy2 };
                  return (
                    <line
                      {...coords}
                      stroke={isMovement ? movementStroke : "var(--border-subtle)"}
                      strokeWidth={isMovement ? 3 : 2}
                      markerEnd={isMovement ? "url(#tree-movement-arrow)" : undefined}
                    />
                  );
                })()}
              </g>
            );
          })}
        </svg>
        {Object.entries(nodesById).map(([idStr, node]) => {
          const id = Number(idStr);
          const pos = positions[id];
          if (!pos) return null;
          const highlighted = highlightIds.includes(id);
          const label = labels?.[id];
          return (
            <motion.div
              key={id}
              layout
              className={clsx(
                "absolute flex items-center justify-center rounded-full border-2 font-mono text-sm font-bold text-text-primary",
                highlighted ? KIND_FILL[highlightKind] : KIND_FILL.none
              )}
              style={{ width: NODE_SIZE, height: NODE_SIZE, left: pos.x, top: pos.y }}
              transition={{ type: "spring", stiffness: 300, damping: 26 }}
            >
              {node.value}
              {id === rootId && rootLabel && (
                <span className="absolute -top-5 text-[9px] font-bold text-accent-pink">{rootLabel}</span>
              )}
              {label !== undefined && (
                <span className="absolute -bottom-4 whitespace-nowrap text-[9px] font-bold text-brand">{label}</span>
              )}
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}

export function TreeLegend({ items }: { items: { colorClass: string; label: string }[] }) {
  return (
    <div className="flex flex-wrap gap-3 border-t border-border-subtle pt-3 text-[11px] text-text-muted">
      {items.map((it) => (
        <span key={it.label} className="flex items-center gap-1.5">
          <span className={clsx("h-3 w-3 rounded border-2", it.colorClass)} />
          {it.label}
        </span>
      ))}
    </div>
  );
}
