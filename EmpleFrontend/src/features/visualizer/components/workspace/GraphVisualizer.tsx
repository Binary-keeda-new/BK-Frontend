"use client";

import { Waypoints } from "lucide-react";
import type { GraphState } from "@/features/visualizer/lib/content-types";
import { cn } from "@/features/visualizer/lib/utils";

function edgeKey(a: string, b: string) {
  return `${a}-${b}`;
}

function edgeMatches(key: string, from: string, to: string) {
  return key === edgeKey(from, to) || key === edgeKey(to, from);
}

export function GraphVisualizer({ state, label = "Graph" }: { state?: GraphState | null; label?: string }) {
  if (!state) {
    return (
      <div className="flex min-h-[260px] items-center justify-center rounded-lg border border-dashed border-border-soft bg-bg p-4">
        <p className="text-xs text-text-dim">no active graph state</p>
      </div>
    );
  }

  const { nodes, edges, resultEdges = [], activeEdge, rejectedEdges = [], visitedNodes = [] } = state;
  const width = Math.max(...nodes.map((n) => n.x), 100) + 60;
  const height = Math.max(...nodes.map((n) => n.y), 100) + 60;
  const nodeById = Object.fromEntries(nodes.map((n) => [n.id, n]));

  return (
    <div>
      <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-text">
        <Waypoints size={15} className="text-accent" />
        {label}
      </div>
      <div className="flex min-h-[260px] items-center justify-center overflow-x-auto rounded-lg border border-dashed border-border-soft bg-bg p-4">
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full" style={{ maxWidth: 480 }}>
          <defs>
            <marker id="graph-dot" markerWidth={4} markerHeight={4} />
          </defs>

          {edges.map((e) => {
            const a = nodeById[e.from];
            const b = nodeById[e.to];
            if (!a || !b) return null;
            const key = edgeKey(e.from, e.to);
            const isResult = resultEdges.some((k) => edgeMatches(k, e.from, e.to));
            const isActive = activeEdge ? edgeMatches(activeEdge, e.from, e.to) : false;
            const isRejected = rejectedEdges.some((k) => edgeMatches(k, e.from, e.to));
            const midX = (a.x + b.x) / 2;
            const midY = (a.y + b.y) / 2;
            return (
              <g key={key}>
                <line
                  x1={a.x}
                  y1={a.y}
                  x2={b.x}
                  y2={b.y}
                  strokeWidth={isResult ? 4 : isActive ? 3.5 : 2}
                  className={cn(
                    isResult ? "stroke-emerald-500" : isActive ? "stroke-accent" : isRejected ? "stroke-rose-500/50" : "stroke-border-soft"
                  )}
                  strokeDasharray={isRejected && !isResult ? "5 4" : undefined}
                />
                <rect x={midX - 11} y={midY - 10} width={22} height={16} rx={4} className="fill-bg" />
                <text
                  x={midX}
                  y={midY + 2}
                  textAnchor="middle"
                  className={cn(
                    "font-mono text-[11px] font-bold",
                    isResult ? "fill-emerald-400" : isActive ? "fill-accent" : isRejected ? "fill-rose-400" : "fill-text-dim"
                  )}
                >
                  {e.weight}
                </text>
              </g>
            );
          })}

          {nodes.map((n) => {
            const isVisited = visitedNodes.includes(n.id);
            return (
              <g key={n.id}>
                <circle
                  cx={n.x}
                  cy={n.y}
                  r={18}
                  strokeWidth={2}
                  className={cn(isVisited ? "fill-accent-soft stroke-accent" : "fill-surface-2 stroke-border-soft")}
                />
                <text x={n.x} y={n.y + 4} textAnchor="middle" className="fill-text font-mono text-[13px] font-semibold">
                  {n.label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
      <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-[11px] text-text-dim">
        <span className="flex items-center gap-1.5">
          <svg width="20" height="8" className="shrink-0"><line x1="1" y1="4" x2="19" y2="4" strokeWidth={2} className="stroke-border-soft" /></svg>
          unexamined edge
        </span>
        <span className="flex items-center gap-1.5">
          <svg width="20" height="8" className="shrink-0"><line x1="1" y1="4" x2="19" y2="4" strokeWidth={3} className="stroke-accent" /></svg>
          currently being examined
        </span>
        <span className="flex items-center gap-1.5">
          <svg width="20" height="8" className="shrink-0"><line x1="1" y1="4" x2="19" y2="4" strokeWidth={4} className="stroke-emerald-500" /></svg>
          accepted into the tree
        </span>
        <span className="flex items-center gap-1.5">
          <svg width="20" height="8" className="shrink-0"><line x1="1" y1="4" x2="19" y2="4" strokeWidth={2} strokeDasharray="5 4" className="stroke-rose-500/50" /></svg>
          rejected (would close a cycle)
        </span>
        <span className="flex items-center gap-1.5">
          <svg width="16" height="16" className="shrink-0"><circle cx="8" cy="8" r="6" strokeWidth={2} className="fill-accent-soft stroke-accent" /></svg>
          node already in the tree
        </span>
      </div>
    </div>
  );
}
