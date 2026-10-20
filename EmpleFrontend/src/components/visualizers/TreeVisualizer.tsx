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

const ROW_HEIGHT = 70;
const NODE_SIZE = 44;
const COL_WIDTH = 64;

const KIND_FILL: Record<TreeHighlightKind, string> = {
  none: "border-border-subtle bg-bg-surface",
  active: "border-accent-cyan bg-accent-cyan/20 shadow-[0_0_12px_rgba(34,211,238,0.5)]",
  compare: "border-accent-purple bg-accent-purple/20",
  new: "border-brand bg-brand/20 shadow-[0_0_14px_rgba(244,88,31,0.6)]",
  removed: "border-accent-red bg-accent-red/20",
  found: "border-accent-green bg-accent-green/30 shadow-[0_0_16px_rgba(34,197,94,0.7)]",
};

interface Pos {
  x: number;
  y: number;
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

  return (
    <div className="overflow-x-auto rounded-xl border border-border-subtle bg-bg-panel p-4">
      <div className="relative" style={{ width: width + NODE_SIZE, height: height + NODE_SIZE + 16 }}>
        <svg className="absolute inset-0" width={width + NODE_SIZE} height={height + NODE_SIZE}>
          {Object.entries(nodesById).map(([idStr, node]) => {
            const id = Number(idStr);
            const pos = positions[id];
            if (!pos) return null;
            return (
              <g key={id}>
                {node.left !== null && positions[node.left] && (
                  <line
                    x1={pos.x + NODE_SIZE / 2}
                    y1={pos.y + NODE_SIZE / 2}
                    x2={positions[node.left].x + NODE_SIZE / 2}
                    y2={positions[node.left].y + NODE_SIZE / 2}
                    stroke="var(--border-subtle)"
                    strokeWidth={2}
                  />
                )}
                {node.right !== null && positions[node.right] && (
                  <line
                    x1={pos.x + NODE_SIZE / 2}
                    y1={pos.y + NODE_SIZE / 2}
                    x2={positions[node.right].x + NODE_SIZE / 2}
                    y2={positions[node.right].y + NODE_SIZE / 2}
                    stroke="var(--border-subtle)"
                    strokeWidth={2}
                  />
                )}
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
