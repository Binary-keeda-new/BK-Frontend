import type { ComponentType } from "react";
import type { CollisionTechnique } from "@/features/visualizer/lib/content-types";

const BOX = 40;
const GAP = 10;

function Buckets({ count, highlight }: { count: number; highlight?: number[] }) {
  return (
    <g>
      {Array.from({ length: count }).map((_, i) => (
        <g key={i} transform={`translate(${i * (BOX + GAP)}, 0)`}>
          <rect
            width={BOX}
            height={BOX}
            rx={6}
            className={highlight?.includes(i) ? "fill-accent-soft stroke-accent" : "fill-surface-2 stroke-border-soft"}
            strokeWidth={1.5}
          />
          <text x={BOX / 2} y={BOX + 16} textAnchor="middle" className="fill-text-dim text-[10px]" fontFamily="monospace">
            {i}
          </text>
        </g>
      ))}
    </g>
  );
}

function ChainingDiagram() {
  const width = 7 * (BOX + GAP) - GAP;
  return (
    <svg viewBox={`0 0 ${width} 150`} className="w-full" style={{ maxWidth: 440 }}>
      <Buckets count={7} highlight={[3]} />
      {/* chain node 10, directly below bucket 3 */}
      <g transform={`translate(${3 * (BOX + GAP) - 10}, 60)`}>
        <rect width={60} height={28} rx={6} className="fill-emerald-500/10 stroke-emerald-500/50" strokeWidth={1.5} />
        <text x={30} y={18} textAnchor="middle" className="fill-emerald-300 text-[11px] font-semibold" fontFamily="monospace">
          10
        </text>
      </g>
      {/* arrow to chain node 17 */}
      <line x1={3 * (BOX + GAP) - 10 + 60} y1={74} x2={3 * (BOX + GAP) - 10 + 90} y2={74} className="stroke-text-dim" strokeWidth={1.5} markerEnd="url(#arrow)" />
      <g transform={`translate(${3 * (BOX + GAP) - 10 + 94}, 60)`}>
        <rect width={60} height={28} rx={6} className="fill-emerald-500/10 stroke-emerald-500/50" strokeWidth={1.5} />
        <text x={30} y={18} textAnchor="middle" className="fill-emerald-300 text-[11px] font-semibold" fontFamily="monospace">
          17
        </text>
      </g>
      {/* arrow from bucket 3 down to node 10 */}
      <line x1={3 * (BOX + GAP) + BOX / 2} y1={BOX} x2={3 * (BOX + GAP) + BOX / 2} y2={60} className="stroke-accent" strokeWidth={1.5} markerEnd="url(#arrow)" />
      <defs>
        <marker id="arrow" viewBox="0 0 10 10" refX={8} refY={5} markerWidth={6} markerHeight={6} orient="auto-start-reverse">
          <path d="M0,0 L10,5 L0,10 z" className="fill-text-dim" />
        </marker>
      </defs>
    </svg>
  );
}

function LinearProbingDiagram() {
  const width = 7 * (BOX + GAP) - GAP;
  return (
    <svg viewBox={`0 0 ${width} 90`} className="w-full" style={{ maxWidth: 440 }}>
      <Buckets count={7} highlight={[3, 4]} />
      <text x={3 * (BOX + GAP) + BOX / 2} y={BOX / 2 + 5} textAnchor="middle" className="fill-text text-[11px] font-semibold" fontFamily="monospace">
        10
      </text>
      <path
        d={`M ${3 * (BOX + GAP) + BOX / 2} -8 C ${3 * (BOX + GAP) + BOX / 2 + 20} -28, ${4 * (BOX + GAP) + BOX / 2 - 20} -28, ${4 * (BOX + GAP) + BOX / 2} -8`}
        fill="none"
        className="stroke-accent"
        strokeWidth={1.5}
        markerEnd="url(#arrow2)"
      />
      <text x={(3.5) * (BOX + GAP) + BOX / 2 - 5} y={-32} textAnchor="middle" className="fill-accent text-[10px] font-semibold">
        17 probes +1
      </text>
      <text x={4 * (BOX + GAP) + BOX / 2} y={BOX / 2 + 5} textAnchor="middle" className="fill-accent text-[11px] font-semibold" fontFamily="monospace">
        17
      </text>
      <defs>
        <marker id="arrow2" viewBox="0 0 10 10" refX={8} refY={5} markerWidth={6} markerHeight={6} orient="auto-start-reverse">
          <path d="M0,0 L10,5 L0,10 z" className="fill-accent" />
        </marker>
      </defs>
    </svg>
  );
}

function QuadraticProbingDiagram() {
  const width = 7 * (BOX + GAP) - GAP;
  return (
    <svg viewBox={`0 0 ${width} 90`} className="w-full" style={{ maxWidth: 440 }}>
      <Buckets count={7} highlight={[3, 4, 0]} />
      <text x={3 * (BOX + GAP) + BOX / 2} y={BOX / 2 + 5} textAnchor="middle" className="fill-text text-[11px] font-semibold" fontFamily="monospace">
        10
      </text>
      <text x={3 * (BOX + GAP) + BOX / 2} y={-14} textAnchor="middle" className="fill-text-dim text-[10px]">
        +1²
      </text>
      <text x={4 * (BOX + GAP) + BOX / 2} y={BOX / 2 + 5} textAnchor="middle" className="fill-accent text-[11px] font-semibold" fontFamily="monospace">
        tried
      </text>
      <text x={0 * (BOX + GAP) + BOX / 2} y={-14} textAnchor="middle" className="fill-text-dim text-[10px]">
        +2²
      </text>
      <text x={0 * (BOX + GAP) + BOX / 2} y={BOX / 2 + 5} textAnchor="middle" className="fill-accent text-[11px] font-semibold" fontFamily="monospace">
        17
      </text>
    </svg>
  );
}

function DoubleHashingDiagram() {
  return (
    <svg viewBox="0 0 360 70" className="w-full" style={{ maxWidth: 440 }}>
      <text x={0} y={20} className="fill-text text-[12px] font-mono font-semibold">
        index(i) = (h1(key) + i * h2(key)) % size
      </text>
      <text x={0} y={44} className="fill-text-dim text-[11px] font-mono">
        i = 0, 1, 2, 3, ...  until an empty slot is found
      </text>
    </svg>
  );
}

const DIAGRAMS: Record<CollisionTechnique["diagram"], ComponentType> = {
  chaining: ChainingDiagram,
  "linear-probing": LinearProbingDiagram,
  "quadratic-probing": QuadraticProbingDiagram,
  "double-hashing": DoubleHashingDiagram,
};

export function CollisionDiagrams({ techniques }: { techniques: CollisionTechnique[] }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {techniques.map((t) => {
        const Diagram = DIAGRAMS[t.diagram];
        return (
          <div key={t.name} className="rounded-xl border border-border bg-surface-2 p-4">
            <h3 className="mb-3 text-sm font-bold text-text">{t.name}</h3>
            <div className="mb-3 overflow-x-auto rounded-lg border border-dashed border-border-soft bg-bg p-4">
              <Diagram />
            </div>
            <p className="text-sm leading-relaxed text-text-muted">{t.description}</p>
            <p className="mt-2 text-xs leading-relaxed text-text-dim">{t.tradeoff}</p>
          </div>
        );
      })}
    </div>
  );
}
