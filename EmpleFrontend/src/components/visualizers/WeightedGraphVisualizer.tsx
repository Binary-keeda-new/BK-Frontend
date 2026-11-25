"use client";

import { AnimatePresence, motion } from "framer-motion";
import clsx from "clsx";
import type { WeightedGraphState } from "@/lib/topics/_shared/weightedGraph";

const SIZE = 300;
const CENTER = SIZE / 2;
const RADIUS = SIZE / 2 - 40;
const NODE_R = 19;

function layoutPositions(vertices: number[]): Map<number, { x: number; y: number }> {
  const n = vertices.length;
  const positions = new Map<number, { x: number; y: number }>();
  vertices.forEach((v, i) => {
    const angle = (2 * Math.PI * i) / Math.max(n, 1) - Math.PI / 2;
    positions.set(v, { x: CENTER + RADIUS * Math.cos(angle), y: CENTER + RADIUS * Math.sin(angle) });
  });
  return positions;
}

function edgeIsHighlighted(state: WeightedGraphState, u: number, v: number): boolean {
  const he = state.highlightEdge;
  if (!he) return false;
  if (he[0] === u && he[1] === v) return true;
  if (!state.directed && he[0] === v && he[1] === u) return true;
  return false;
}

interface WeightedGraphVisualizerProps {
  state: WeightedGraphState | null;
  /** Edges to permanently highlight green (e.g. the MST built so far), independent of `highlightEdge`. */
  confirmedEdges?: [number, number][];
}

function edgeIsConfirmed(confirmed: [number, number][] | undefined, directed: boolean, u: number, v: number): boolean {
  if (!confirmed) return false;
  return confirmed.some(([a, b]) => (a === u && b === v) || (!directed && a === v && b === u));
}

export function WeightedGraphVisualizer({ state, confirmedEdges }: WeightedGraphVisualizerProps) {
  if (!state || state.vertices.length === 0) {
    return (
      <div className="flex h-40 items-center justify-center rounded-xl border border-dashed border-border-subtle text-sm text-text-muted">
        No graph to show yet.
      </div>
    );
  }

  const positions = layoutPositions(state.vertices);

  return (
    <div className="space-y-4">
      <div className="overflow-x-auto rounded-xl border border-border-subtle bg-bg-panel p-3">
        <svg
          viewBox={`0 0 ${SIZE} ${SIZE}`}
          className="mx-auto block aspect-square w-full max-w-[340px]"
          role="img"
          aria-label={`Weighted graph with ${state.vertices.length} vertices`}
        >
          <defs>
            <marker id="wgraph-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 0 L 10 5 L 0 10 z" fill="var(--border-subtle)" />
            </marker>
            <marker id="wgraph-arrow-active" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 0 L 10 5 L 0 10 z" fill="var(--brand)" />
            </marker>
          </defs>

          {state.edges.map((e, i) => {
            const highlighted = edgeIsHighlighted(state, e.from, e.to);
            const confirmed = edgeIsConfirmed(confirmedEdges, state.directed, e.from, e.to);
            // When this edge is the one just traversed, draw it in the actual
            // direction of movement (which may be the reverse of how the edge
            // was originally stored) so the arrow always shows where the
            // traversal is heading, even on an undirected graph.
            const he = state.highlightEdge;
            const reversed = highlighted && !!he && he[0] === e.to && he[1] === e.from;
            const fromV = reversed ? e.to : e.from;
            const toV = reversed ? e.from : e.to;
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
            const mx = (x1 + x2) / 2;
            const my = (y1 + y2) / 2;
            return (
              <g key={`${e.from}-${e.to}-${i}`}>
                <line
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke={highlighted ? "var(--brand)" : confirmed ? "var(--accent-green)" : "var(--border-subtle)"}
                  strokeWidth={highlighted || confirmed ? 3 : 1.5}
                  markerEnd={
                    state.directed || highlighted ? `url(#${highlighted ? "wgraph-arrow-active" : "wgraph-arrow"})` : undefined
                  }
                />
                <rect x={mx - 9} y={my - 8} width={18} height={14} rx={3} fill="var(--bg-panel)" />
                <text x={mx} y={my - 1} textAnchor="middle" dominantBaseline="central" fill="var(--text-secondary)" fontSize={9} fontWeight={700}>
                  {e.weight}
                </text>
              </g>
            );
          })}

          {state.vertices.map((v) => {
            const p = positions.get(v);
            if (!p) return null;
            const isActive = state.activeVertex === v;
            const isVisited = state.visited.includes(v);
            const stroke = isActive ? "var(--brand)" : isVisited ? "var(--accent-green)" : "var(--border-subtle)";
            const fill = isActive ? "rgba(244,88,31,0.22)" : isVisited ? "rgba(34,197,94,0.22)" : "var(--bg-surface)";
            const d = state.distances[v];
            const distLabel = d === undefined || d === Infinity ? "∞" : String(d);
            return (
              <g key={v}>
                <circle cx={p.x} cy={p.y} r={NODE_R} fill={fill} stroke={stroke} strokeWidth={2} />
                <text x={p.x} y={p.y - 4} textAnchor="middle" dominantBaseline="central" fill="var(--text-primary)" fontSize={11} fontWeight={700}>
                  {v}
                </text>
                <text x={p.x} y={p.y + 9} textAnchor="middle" dominantBaseline="central" fill="var(--text-muted)" fontSize={8}>
                  {distLabel}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <ChipRow label="Frontier" values={state.frontier} emptyText="empty" />

      <div className="flex flex-wrap gap-4 text-xs text-text-secondary">
        <span>
          Vertices: <strong className="text-text-primary">{state.vertices.length}</strong>
        </span>
        <span>
          Edges: <strong className="text-text-primary">{state.edges.length}</strong>
        </span>
      </div>

      <div className="flex flex-wrap gap-3 border-t border-border-subtle pt-3 text-[11px] text-text-muted">
        <LegendItem colorClass="border-brand bg-brand/20" label="Active" />
        <LegendItem colorClass="border-accent-green bg-accent-green/20" label="Finalized / visited" />
        <LegendItem colorClass="border-border-subtle bg-bg-surface" label="Unvisited" />
      </div>
    </div>
  );
}

function ChipRow({ label, values, emptyText }: { label: string; values: number[]; emptyText: string }) {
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
              className="rounded-full border-2 border-brand/50 px-2.5 py-0.5 font-mono text-xs font-bold text-brand"
            >
              {v}
            </motion.span>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}

function LegendItem({ colorClass, label }: { colorClass: string; label: string }) {
  return (
    <span className="flex items-center gap-1.5">
      <span className={clsx("h-3 w-3 rounded-full border-2", colorClass)} />
      {label}
    </span>
  );
}
