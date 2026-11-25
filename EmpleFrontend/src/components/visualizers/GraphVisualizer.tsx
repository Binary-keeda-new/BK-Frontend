"use client";

import { AnimatePresence, motion } from "framer-motion";
import clsx from "clsx";
import type { GraphState } from "@/lib/topics/graph/types";

type VertexKind = "none" | "active" | "visited";

const VERTEX_COLORS: Record<VertexKind, { stroke: string; fill: string }> = {
  none: { stroke: "var(--border-subtle)", fill: "var(--bg-surface)" },
  active: { stroke: "var(--accent-cyan)", fill: "rgba(34, 211, 238, 0.22)" },
  visited: { stroke: "var(--accent-green)", fill: "rgba(34, 197, 94, 0.25)" },
};

const SIZE = 280;
const CENTER = SIZE / 2;
const RADIUS = SIZE / 2 - 34;
const NODE_R = 17;

function layoutPositions(vertices: number[]): Map<number, { x: number; y: number }> {
  const n = vertices.length;
  const positions = new Map<number, { x: number; y: number }>();
  vertices.forEach((v, i) => {
    const angle = (2 * Math.PI * i) / Math.max(n, 1) - Math.PI / 2;
    positions.set(v, {
      x: CENTER + RADIUS * Math.cos(angle),
      y: CENTER + RADIUS * Math.sin(angle),
    });
  });
  return positions;
}

function edgeIsHighlighted(state: GraphState, u: number, v: number): boolean {
  const he = state.highlightEdge;
  if (!he) return false;
  if (he[0] === u && he[1] === v) return true;
  if (!state.directed && he[0] === v && he[1] === u) return true;
  return false;
}

export function GraphVisualizer({ state }: { state: GraphState | null }) {
  if (!state || state.vertices.length === 0) {
    return (
      <div className="flex h-40 items-center justify-center rounded-xl border border-dashed border-border-subtle text-sm text-text-muted">
        Add a vertex to start the graph.
      </div>
    );
  }

  const positions = layoutPositions(state.vertices);

  return (
    <div className="space-y-4">
      <div className="overflow-x-auto rounded-xl border border-border-subtle bg-bg-panel p-3">
        <svg
          viewBox={`0 0 ${SIZE} ${SIZE}`}
          className="mx-auto block aspect-square w-full max-w-[320px]"
          role="img"
          aria-label={`Graph with ${state.vertices.length} vertices and ${state.edges.length} edges, ${
            state.directed ? "directed" : "undirected"
          }`}
        >
          <defs>
            <marker id="graph-arrow-default" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 0 L 10 5 L 0 10 z" fill="var(--border-subtle)" />
            </marker>
            <marker id="graph-arrow-active" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 0 L 10 5 L 0 10 z" fill="var(--accent-orange)" />
            </marker>
          </defs>

          {state.edges.map(([u, v], i) => {
            const highlighted = edgeIsHighlighted(state, u, v);
            // When this edge is the one just traversed, draw it in the actual
            // direction of movement (which may be the reverse of how the edge
            // was originally stored) so the arrow always shows where the
            // traversal is heading, even on an undirected graph.
            const he = state.highlightEdge;
            const reversed = highlighted && !!he && he[0] === v && he[1] === u;
            const fromV = reversed ? v : u;
            const toV = reversed ? u : v;
            const pu = positions.get(fromV);
            const pv = positions.get(toV);
            if (!pu || !pv) return null;
            const dx = pv.x - pu.x;
            const dy = pv.y - pu.y;
            const dist = Math.sqrt(dx * dx + dy * dy) || 1;
            const ux = dx / dist;
            const uy = dy / dist;
            const x1 = pu.x + ux * NODE_R;
            const y1 = pu.y + uy * NODE_R;
            const x2 = pv.x - ux * NODE_R;
            const y2 = pv.y - uy * NODE_R;
            return (
              <line
                key={`${u}-${v}-${i}`}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke={highlighted ? "var(--accent-orange)" : "var(--border-subtle)"}
                strokeWidth={highlighted ? 3 : 1.5}
                markerEnd={
                  state.directed || highlighted
                    ? `url(#${highlighted ? "graph-arrow-active" : "graph-arrow-default"})`
                    : undefined
                }
              />
            );
          })}

          {state.vertices.map((v) => {
            const p = positions.get(v);
            if (!p) return null;
            const kind: VertexKind = state.activeVertex === v ? "active" : state.visited.includes(v) ? "visited" : "none";
            const colors = VERTEX_COLORS[kind];
            return (
              <g key={v}>
                <circle cx={p.x} cy={p.y} r={NODE_R} fill={colors.fill} stroke={colors.stroke} strokeWidth={2} />
                <text
                  x={p.x}
                  y={p.y}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fill="var(--text-primary)"
                  fontSize={11}
                  fontWeight={700}
                  className="pointer-events-none select-none"
                >
                  {v}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <ChipRow label="Frontier (queue / stack)" values={state.frontier} emptyText="empty" accent="cyan" />
      <ChipRow label="Visit order" values={state.order} emptyText="none yet" accent="green" />

      <div className="flex flex-wrap gap-4 text-xs text-text-secondary">
        <span>
          Vertices: <strong className="text-text-primary">{state.vertices.length}</strong>
        </span>
        <span>
          Edges: <strong className="text-text-primary">{state.edges.length}</strong>
        </span>
        <span>
          Mode: <strong className="text-text-primary">{state.directed ? "Directed" : "Undirected"}</strong>
        </span>
      </div>

      <Legend />
    </div>
  );
}

function ChipRow({
  label,
  values,
  emptyText,
  accent,
}: {
  label: string;
  values: number[];
  emptyText: string;
  accent: "cyan" | "green";
}) {
  const accentClass = accent === "cyan" ? "border-accent-cyan/50 text-accent-cyan" : "border-accent-green/50 text-accent-green";
  return (
    <div className="space-y-1.5">
      <span className="text-[11px] font-semibold uppercase tracking-wide text-text-muted">{label}</span>
      <div className="flex min-h-[2.25rem] flex-wrap items-center gap-1.5 rounded-lg border border-border-subtle bg-bg-surface p-2">
        {values.length === 0 && <span className="text-xs text-text-muted">{emptyText}</span>}
        <AnimatePresence initial={false}>
          {values.map((v, i) => (
            <motion.span
              key={`${v}-${i}`}
              layout
              initial={{ opacity: 0, scale: 0.7 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.7 }}
              transition={{ type: "spring", stiffness: 320, damping: 24 }}
              className={clsx("rounded-full border-2 px-2.5 py-0.5 font-mono text-xs font-bold", accentClass)}
            >
              {v}
            </motion.span>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}

function Legend() {
  const items: { kind: VertexKind; label: string }[] = [
    { kind: "active", label: "Active vertex" },
    { kind: "visited", label: "Visited" },
  ];
  return (
    <div className="flex flex-wrap gap-3 border-t border-border-subtle pt-3 text-[11px] text-text-muted">
      {items.map((it) => {
        const colors = VERTEX_COLORS[it.kind];
        return (
          <span key={it.kind} className="flex items-center gap-1.5">
            <span
              className="h-3 w-3 rounded-full border-2"
              style={{ borderColor: colors.stroke, background: colors.fill }}
            />
            {it.label}
          </span>
        );
      })}
      <span className="flex items-center gap-1.5">
        <span className="h-0.5 w-4 rounded" style={{ background: "var(--accent-orange)" }} />
        Last traversed edge
      </span>
    </div>
  );
}
