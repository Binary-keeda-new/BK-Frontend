"use client";

import { motion } from "framer-motion";
import clsx from "clsx";
import type { RedBlackTreeState } from "@/lib/topics/red-black-tree/types";

const ROW_HEIGHT = 70;
const NODE_SIZE = 44;
const COL_WIDTH = 64;

// Base fill communicates the node's actual red/black color — this is the
// whole point of the data structure, so it must read unambiguously even
// when the node isn't highlighted.
const COLOR_BASE: Record<"red" | "black", string> = {
  red: "border-accent-red bg-accent-red/25 text-text-primary",
  black: "border-text-primary bg-bg-base text-text-primary",
};

// Highlight is layered on TOP of the base color as a ring/glow, so both the
// red/black signal and the "what's happening right now" signal stay visible
// at once.
const HIGHLIGHT_RING: Record<RedBlackTreeState["highlightKind"], string> = {
  none: "",
  active: "ring-2 ring-accent-cyan shadow-[0_0_12px_rgba(34,211,238,0.6)]",
  compare: "ring-2 ring-accent-purple shadow-[0_0_12px_rgba(168,85,247,0.6)]",
  new: "ring-2 ring-accent-green shadow-[0_0_14px_rgba(34,197,94,0.7)]",
  removed: "ring-2 ring-accent-red shadow-[0_0_14px_rgba(239,68,68,0.8)] opacity-70",
  violation: "ring-2 ring-accent-orange shadow-[0_0_14px_rgba(249,115,22,0.85)]",
  rotate: "ring-2 ring-accent-pink shadow-[0_0_14px_rgba(236,72,153,0.75)]",
  recolor: "ring-2 ring-accent-yellow shadow-[0_0_14px_rgba(234,179,8,0.75)]",
};

interface Pos {
  x: number;
  y: number;
}

function computeLayout(nodesById: RedBlackTreeState["nodesById"], rootId: number | null) {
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

export function RedBlackTreeVisualizer({ state }: { state: RedBlackTreeState | null }) {
  if (!state || state.rootId === null) {
    return (
      <div className="flex h-40 items-center justify-center rounded-xl border border-dashed border-border-subtle text-sm text-text-muted">
        Insert a value to build the tree.
      </div>
    );
  }

  const { nodesById, rootId } = state;
  const { positions, width } = computeLayout(nodesById, rootId);
  const maxDepth = Object.values(positions).reduce((m, p) => Math.max(m, p.y), 0);
  const height = maxDepth + ROW_HEIGHT;

  return (
    <div className="space-y-4">
      <div className="overflow-x-auto rounded-xl border border-border-subtle bg-bg-panel p-4">
        <div className="relative" style={{ width: width + NODE_SIZE, height: height + NODE_SIZE }}>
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
            const highlighted = state.highlightIds.includes(id);
            return (
              <motion.div
                key={id}
                layout
                className={clsx(
                  "absolute flex items-center justify-center rounded-full border-2 font-mono text-sm font-bold",
                  COLOR_BASE[node.color],
                  highlighted && HIGHLIGHT_RING[state.highlightKind]
                )}
                style={{ width: NODE_SIZE, height: NODE_SIZE, left: pos.x, top: pos.y }}
                transition={{ type: "spring", stiffness: 300, damping: 26 }}
              >
                {node.value}
                {id === rootId && (
                  <span className="absolute -top-5 text-[9px] font-bold text-accent-pink">ROOT</span>
                )}
              </motion.div>
            );
          })}
        </div>
      </div>

      {state.explanationDetail && (
        <p className="text-[11px] italic text-text-muted">{state.explanationDetail}</p>
      )}

      <div className="flex flex-wrap gap-3 border-t border-border-subtle pt-3 text-[11px] text-text-muted">
        <LegendItem colorClass={COLOR_BASE.red} label="Red node" />
        <LegendItem colorClass={COLOR_BASE.black} label="Black node" />
        <LegendItem colorClass={clsx(COLOR_BASE.black, HIGHLIGHT_RING.active)} label="Active / traversing" />
        <LegendItem colorClass={clsx(COLOR_BASE.black, HIGHLIGHT_RING.compare)} label="Comparing" />
        <LegendItem colorClass={clsx(COLOR_BASE.black, HIGHLIGHT_RING.new)} label="New / found" />
        <LegendItem colorClass={clsx(COLOR_BASE.black, HIGHLIGHT_RING.violation)} label="Red-red / black-height violation" />
        <LegendItem colorClass={clsx(COLOR_BASE.black, HIGHLIGHT_RING.rotate)} label="Rotating" />
        <LegendItem colorClass={clsx(COLOR_BASE.black, HIGHLIGHT_RING.recolor)} label="Recoloring" />
        <LegendItem colorClass={clsx(COLOR_BASE.black, HIGHLIGHT_RING.removed)} label="Removed" />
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
