"use client";

import { useState, type ReactNode } from "react";
import { HelpCircle } from "lucide-react";
import { QuizPanel } from "@/features/visualizer/components/workspace/QuizPanel";
import { CodeBlock } from "@/features/visualizer/components/workspace/CodeBlock";
import type { QuizQuestion } from "@/features/visualizer/lib/content-types";

export type Color = "accent" | "sky" | "fuchsia" | "emerald" | "amber";

export const colorClasses: Record<Color, string> = {
  accent: "bg-accent-soft text-accent",
  sky: "bg-sky-500/10 text-sky-400",
  fuchsia: "bg-fuchsia-500/10 text-fuchsia-400",
  emerald: "bg-emerald-500/10 text-emerald-400",
  amber: "bg-amber-500/10 text-amber-400",
};

const borderClasses: Record<Color, string> = {
  accent: "border-accent/20 bg-accent-soft/10",
  sky: "border-sky-500/20 bg-sky-500/5",
  fuchsia: "border-fuchsia-500/20 bg-fuchsia-500/5",
  emerald: "border-emerald-500/20 bg-emerald-500/5",
  amber: "border-amber-500/20 bg-amber-500/5",
};

export const hex: Record<Color, string> = {
  accent: "#e8603c",
  sky: "#38bdf8",
  fuchsia: "#e879f9",
  emerald: "#4ade80",
  amber: "#fbbf24",
};

export function SectionHeading({
  icon: Icon,
  color,
  children,
}: {
  icon: React.ComponentType<{ size?: number }>;
  color: Color;
  children: ReactNode;
}) {
  return (
    <div className="mb-4 flex items-center gap-3">
      <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${colorClasses[color]}`}>
        <Icon size={19} />
      </div>
      <h2 className="text-xl font-bold text-text">{children}</h2>
    </div>
  );
}

export function NoteBox({ color, title, children }: { color: Color; title?: string; children: ReactNode }) {
  return (
    <div className={`mt-3 rounded-lg border p-4 text-sm leading-relaxed text-text-muted ${borderClasses[color]}`}>
      {title && <p className="mb-3 font-semibold text-text">{title}</p>}
      <div className="flex flex-col gap-3">{children}</div>
    </div>
  );
}

export function ComplexityTable({
  color,
  rows,
}: {
  color: Color;
  rows: { op: string; complexity: string; note: string }[];
}) {
  return (
    <div className="overflow-x-auto rounded-lg border border-border-soft">
      <table className="w-full border-collapse text-left text-sm">
        <thead>
          <tr className="border-b border-border-soft bg-surface-2/60">
            <th className="px-4 py-2.5 font-semibold text-text">Operation</th>
            <th className="px-4 py-2.5 font-semibold text-text">Complexity</th>
            <th className="px-4 py-2.5 font-semibold text-text">Note</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.op} className="border-b border-border-soft last:border-0">
              <td className="px-4 py-2.5 font-mono text-text">{r.op}</td>
              <td className={`px-4 py-2.5 font-mono font-semibold`} style={{ color: hex[color] }}>
                {r.complexity}
              </td>
              <td className="px-4 py-2.5 text-text-muted">{r.note}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function InfoGrid({ items }: { items: { title: string; body: string }[] }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {items.map((item) => (
        <div key={item.title} className="rounded-lg border border-border-soft bg-surface-2/60 p-4">
          <p className="mb-1 text-sm font-semibold text-text">{item.title}</p>
          <p className="text-xs leading-relaxed text-text-muted">{item.body}</p>
        </div>
      ))}
    </div>
  );
}

export function BlogHeader({ eyebrow, title, intro, color }: { eyebrow: string; title: string; intro: string; color: Color }) {
  const gradients: Record<Color, string> = {
    accent: "from-accent-soft/40",
    sky: "from-sky-500/20",
    fuchsia: "from-fuchsia-500/20",
    emerald: "from-emerald-500/20",
    amber: "from-amber-500/20",
  };
  const textColor: Record<Color, string> = {
    accent: "text-accent",
    sky: "text-sky-400",
    fuchsia: "text-fuchsia-400",
    emerald: "text-emerald-400",
    amber: "text-amber-400",
  };
  return (
    <div className={`border-b border-border bg-gradient-to-br ${gradients[color]} via-transparent to-transparent px-6 py-8 sm:px-10`}>
      <p className={`mb-2 text-xs font-semibold uppercase tracking-wide ${textColor[color]}`}>{eyebrow}</p>
      <h1 className="text-2xl font-bold tracking-tight text-text sm:text-3xl">{title}</h1>
      <p className="mt-3 text-sm leading-relaxed text-text-muted text-justify">{intro}</p>
    </div>
  );
}

export function QuizSection({ quiz }: { quiz: QuizQuestion[] }) {
  return (
    <div className="border-t border-border px-6 py-10 sm:px-10">
      <SectionHeading icon={HelpCircle} color="accent">
        Test Your Understanding
      </SectionHeading>
      <p className="mb-6 text-sm leading-relaxed text-text-muted text-justify">
        5 questions covering the theory above, exactly the kind asked in a semester exam.
      </p>
      <QuizPanel questions={quiz} language="c" />
    </div>
  );
}

export function BlogShell({ children }: { children: ReactNode }) {
  return (
    <div className="mb-12 overflow-hidden rounded-2xl border border-border bg-surface">
      {children}
      <div className="border-t border-border px-6 py-4 sm:px-10">
        <p className="text-xs leading-relaxed text-text-dim">
          This content is AI-generated and may contain mistakes. Verify against your textbook or instructor before
          relying on it for an exam.
        </p>
      </div>
    </div>
  );
}

export function Section({ color, bg, id, children }: { color?: Color; bg?: boolean; id?: string; children: ReactNode }) {
  const bgClass = bg && color ? borderClasses[color].split(" ").find((c) => c.startsWith("bg-")) ?? "" : "";
  return (
    <div id={id} className={`scroll-mt-20 border-t border-border px-6 py-10 sm:px-10 ${bgClass}`}>
      {children}
    </div>
  );
}

export function TOC({ items }: { items: { id: string; label: string }[] }) {
  return (
    <nav className="border-t border-border bg-surface-2/40 px-6 py-5 sm:px-10">
      <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-text-dim">On this page</p>
      <div className="flex flex-wrap gap-2">
        {items.map((item) => (
          <a
            key={item.id}
            href={`#${item.id}`}
            className="rounded-full border border-border-soft bg-bg px-3 py-1.5 text-xs font-medium text-text-muted transition-colors hover:border-accent/40 hover:text-text"
          >
            {item.label}
          </a>
        ))}
      </div>
    </nav>
  );
}

export function ComparisonTable({ columns, rows }: { columns: string[]; rows: (string | ReactNode)[][] }) {
  return (
    <div className="overflow-x-auto rounded-lg border border-border-soft">
      <table className="w-full min-w-[560px] border-collapse text-left text-sm">
        <thead>
          <tr className="border-b border-border-soft bg-surface-2/60">
            {columns.map((c, i) => (
              <th key={i} className="px-4 py-2.5 font-semibold text-text">
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i} className="border-b border-border-soft last:border-0">
              {row.map((cell, j) => (
                <td key={j} className={`px-4 py-2.5 align-top ${j === 0 ? "font-semibold text-text" : "text-text-muted"}`}>
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export interface OperationSpec {
  title: string;
  purpose: string;
  steps: string[];
  /** Complete, runnable C program (struct + function + a main() that demonstrates it). */
  c: string;
  cpp: string;
  python: string;
  dryRun?: string;
  edgeCases?: string[];
  defaultOpen?: boolean;
}

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setCopied(true);
          setTimeout(() => setCopied(false), 1500);
        } catch {
          // clipboard unavailable, ignore
        }
      }}
      className="absolute right-2 top-2 z-10 rounded-md border border-border-soft bg-surface-2 px-2 py-1 text-[11px] font-semibold text-text-muted hover:text-text"
    >
      {copied ? "Copied!" : "Copy"}
    </button>
  );
}

type CodeTab = "c" | "cpp" | "python";

/** A collapsible <details> block for one operation: purpose, numbered algorithm, C/C++/Python code (copyable), dry run, edge cases. */
export function OperationBlock({ op, color }: { op: OperationSpec; color: Color }) {
  const [tab, setTab] = useState<CodeTab>("c");
  const codeByTab: Record<CodeTab, { code: string; language: "c" | "cpp" | "python" }> = {
    c: { code: op.c, language: "c" },
    cpp: { code: op.cpp, language: "cpp" },
    python: { code: op.python, language: "python" },
  };
  const active = codeByTab[tab];
  return (
    <details className="group rounded-lg border border-border-soft bg-surface-2/40 open:bg-surface-2/60" open={op.defaultOpen}>
      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 text-sm font-semibold text-text">
        {op.title}
        <span className="text-text-dim transition-transform group-open:rotate-180">⌄</span>
      </summary>
      <div className="border-t border-border-soft px-4 py-4 text-sm leading-relaxed text-text-muted">
        <p className="mb-3 text-justify">{op.purpose}</p>

        <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-text-dim">Algorithm</p>
        <ol className="mb-4 list-decimal space-y-1 pl-5">
          {op.steps.map((s, i) => (
            <li key={i}>{s}</li>
          ))}
        </ol>

        <div className="mb-1.5 flex items-center gap-2">
          <p className="text-xs font-semibold uppercase tracking-wide text-text-dim">Implementation</p>
          <div className="ml-auto flex gap-1">
            {(["c", "cpp", "python"] as CodeTab[]).map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`rounded px-2 py-0.5 text-xs font-semibold ${tab === t ? colorClasses[color] : "text-text-dim hover:text-text"}`}
              >
                {t === "c" ? "C" : t === "cpp" ? "C++" : "Python"}
              </button>
            ))}
          </div>
        </div>
        <div className="relative">
          <CopyButton text={active.code} />
          <CodeBlock code={active.code} language={active.language} />
        </div>

        {op.dryRun && (
          <div className="mt-4 rounded-md border border-border-soft bg-bg p-3 font-mono text-xs leading-relaxed text-text-muted">
            <p className="mb-1 font-sans text-xs font-semibold uppercase tracking-wide text-text-dim">Dry run</p>
            <pre className="whitespace-pre-wrap">{op.dryRun}</pre>
          </div>
        )}

        {op.edgeCases && op.edgeCases.length > 0 && (
          <div className="mt-4">
            <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-text-dim">Edge cases</p>
            <ul className="list-disc space-y-1 pl-5">
              {op.edgeCases.map((e, i) => (
                <li key={i}>{e}</li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </details>
  );
}

const ARROW_MARKERS = (
  <defs>
    <marker id="llarrow" viewBox="0 0 10 10" refX={8} refY={5} markerWidth={6} markerHeight={6} orient="auto-start-reverse">
      <path d="M0,0 L10,5 L0,10 z" className="fill-text-dim" />
    </marker>
  </defs>
);

const NODE_W = 64;
const PTR_W = 28;
const NODE_H = 42;
const ARROW_GAP = 34;
const BASE_ADDR = 1000;
const ADDR_STEP = 8;

export interface ChainDiagramProps {
  variant: "singly" | "doubly";
  values: string[];
  circular?: boolean;
  dummyLabel?: string;
  color: Color;
}

/**
 * Flexible node-chain diagram covering singly/doubly, linear/circular, and an optional
 * leading dummy node (used for header-list and sentinel-node diagrams).
 */
export function ChainDiagram({ variant, values, circular, dummyLabel, color }: ChainDiagramProps) {
  const nodes = dummyLabel ? [{ dummy: true, label: dummyLabel }, ...values.map((v) => ({ dummy: false, label: v }))] : values.map((v) => ({ dummy: false, label: v }));
  const addresses = nodes.map((_, i) => BASE_ADDR + i * ADDR_STEP);
  const nodeTotalW = variant === "doubly" ? PTR_W + NODE_W + PTR_W : NODE_W + PTR_W;
  const step = nodeTotalW + ARROW_GAP;
  const topPad = dummyLabel ? 26 : 60;
  const bottomPad = circular ? 46 : 26;
  const width = nodes.length * step - ARROW_GAP + (circular ? 10 : 70);
  const height = NODE_H + topPad + bottomPad;
  const midY = topPad + NODE_H / 2;
  const c = hex[color];

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="w-full" style={{ maxWidth: 620 }}>
      {ARROW_MARKERS}

      {!dummyLabel && (
        <g>
          <rect x={0} y={0} width={56} height={24} rx={6} className="fill-surface-2 stroke-border-soft" strokeWidth={1.5} />
          <text x={28} y={16} textAnchor="middle" className="fill-text text-[11px] font-mono font-semibold">
            HEAD
          </text>
          <line x1={28} y1={24} x2={28} y2={topPad - 2} className="stroke-text-dim" strokeWidth={1.5} markerEnd="url(#llarrow)" />
        </g>
      )}

      {nodes.map((node, i) => {
        const x = i * step;
        const dataX = variant === "doubly" ? PTR_W : 0;
        const prevVal = i > 0 ? addresses[i - 1] : circular ? addresses[nodes.length - 1] : "NULL";
        const nextVal = i < nodes.length - 1 ? addresses[i + 1] : circular ? addresses[0] : "NULL";
        return (
          <g key={i} transform={`translate(${x}, ${topPad})`}>
            <text x={dataX + NODE_W - 4} y={-8} textAnchor="end" className="fill-text text-[9px] font-mono font-semibold">
              @{addresses[i]}
            </text>
            {variant === "doubly" && (
              <>
                <rect width={PTR_W} height={NODE_H} className={node.dummy ? "fill-surface-2" : "fill-bg"} stroke={c} strokeWidth={1.5} strokeDasharray={node.dummy ? "3 2" : undefined} />
                <text x={PTR_W / 2} y={NODE_H / 2 + 4} textAnchor="middle" className="fill-text text-[8px] font-mono font-semibold">
                  {prevVal}
                </text>
              </>
            )}
            <rect
              x={dataX}
              width={NODE_W}
              height={NODE_H}
              rx={node.dummy ? 8 : 0}
              fill={node.dummy ? `${c}15` : `${c}22`}
              stroke={c}
              strokeWidth={1.5}
              strokeDasharray={node.dummy ? "4 3" : undefined}
            />
            <text x={dataX + NODE_W / 2} y={NODE_H / 2 + 5} textAnchor="middle" className="fill-text text-[12px] font-mono font-semibold">
              {node.label}
            </text>
            <rect x={dataX + NODE_W} width={PTR_W} height={NODE_H} className="fill-bg" stroke={c} strokeWidth={1.5} />
            <text x={dataX + NODE_W + PTR_W / 2} y={NODE_H / 2 + 4} textAnchor="middle" className="fill-text text-[8px] font-mono font-semibold">
              {nextVal}
            </text>
          </g>
        );
      })}

      {nodes.slice(0, -1).map((_, i) => {
        const x1 = i * step + nodeTotalW;
        const x2 = (i + 1) * step;
        return (
          <line
            key={`next-${i}`}
            x1={x1}
            y1={midY - (variant === "doubly" ? 6 : 0)}
            x2={x2}
            y2={midY - (variant === "doubly" ? 6 : 0)}
            className="stroke-text-dim"
            strokeWidth={1.5}
            markerEnd="url(#llarrow)"
          />
        );
      })}

      {variant === "doubly" &&
        nodes.slice(1).map((_, i) => {
          const x1 = (i + 1) * step;
          const x2 = i * step + nodeTotalW;
          return (
            <line key={`prev-${i}`} x1={x1} y1={midY + 10} x2={x2} y2={midY + 10} className="stroke-text-dim" strokeWidth={1.5} markerEnd="url(#llarrow)" />
          );
        })}

      {circular && (
        <path
          d={`M ${(nodes.length - 1) * step + nodeTotalW} ${midY} L ${(nodes.length - 1) * step + nodeTotalW} ${height - 10} L ${(variant === "doubly" ? PTR_W : 0)} ${height - 10} L ${variant === "doubly" ? PTR_W : 0} ${topPad + NODE_H}`}
          fill="none"
          className="stroke-text-dim"
          strokeWidth={1.5}
          markerEnd="url(#llarrow)"
        />
      )}
    </svg>
  );
}

const SKIP_VALUES = [3, 6, 7, 9, 12, 17, 19];
const SKIP_LEVELS = [
  [3, 6, 7, 9, 12, 17, 19],
  [7, 9, 12, 19],
  [7, 12, 19],
  [7, 19],
];

export function SkipListDiagram({ color }: { color: Color }) {
  const c = hex[color];
  const headW = 50;
  const spacing = 56;
  const cellW = 38;
  const cellH = 32;
  const rowGap = 54;
  const levels = [...SKIP_LEVELS].reverse();
  const width = headW + SKIP_VALUES.length * spacing + 90;
  const height = levels.length * rowGap + 20;

  const xFor = (v: number) => headW + SKIP_VALUES.indexOf(v) * spacing;

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="w-full" style={{ maxWidth: 620 }}>
      {ARROW_MARKERS}
      {levels.map((levelValues, li) => {
        const y = li * rowGap + 16;
        const points = [{ x: 0, label: "HEAD", isHead: true }, ...levelValues.map((v) => ({ x: xFor(v), label: String(v), isHead: false }))];
        return (
          <g key={li}>
            <text x={width - 10} y={y + cellH / 2 + 5} textAnchor="end" className="fill-text text-[11px] font-mono font-semibold">
              L{levels.length - 1 - li}
            </text>
            {points.map((p, i) => (
              <g key={i} transform={`translate(${p.x}, ${y})`}>
                <rect
                  width={p.isHead ? headW - 10 : cellW}
                  height={cellH}
                  rx={6}
                  fill={p.isHead ? "transparent" : `${c}22`}
                  stroke={p.isHead ? "none" : c}
                  strokeWidth={1.5}
                  className={p.isHead ? "fill-surface-2 stroke-border-soft" : ""}
                />
                <text
                  x={(p.isHead ? headW - 10 : cellW) / 2}
                  y={cellH / 2 + 5}
                  textAnchor="middle"
                  className={`font-mono text-[11px] font-semibold ${p.isHead ? "fill-text-dim" : "fill-text"}`}
                >
                  {p.label}
                </text>
              </g>
            ))}
            {points.slice(0, -1).map((p, i) => {
              const next = points[i + 1];
              const x1 = p.x + (p.isHead ? headW - 10 : cellW);
              return <line key={i} x1={x1} y1={y + cellH / 2} x2={next.x} y2={y + cellH / 2} className="stroke-text-dim" strokeWidth={1.5} markerEnd="url(#llarrow)" />;
            })}
            <line
              x1={points[points.length - 1].x + cellW}
              y1={y + cellH / 2}
              x2={points[points.length - 1].x + cellW + 24}
              y2={y + cellH / 2}
              className="stroke-text-dim"
              strokeWidth={1.5}
              markerEnd="url(#llarrow)"
            />
            <text x={points[points.length - 1].x + cellW + 28} y={y + cellH / 2 + 4} className="fill-text text-[10px] font-mono font-semibold">
              NIL
            </text>
          </g>
        );
      })}
    </svg>
  );
}

export function GeneralizedListDiagram({ color }: { color: Color }) {
  const c = hex[color];
  const w = 70;
  const h = 40;
  const gap = 30;
  const top = [
    { label: "a", kind: "atom" as const },
    { label: "LIST", kind: "list" as const },
    { label: "d", kind: "atom" as const },
  ];
  const child = ["b", "c"];

  return (
    <svg viewBox="0 0 420 180" className="w-full" style={{ maxWidth: 460 }}>
      {ARROW_MARKERS}
      <text x={0} y={14} className="fill-text-dim text-[11px] font-semibold">
        Top-level list: (a, (b, c), d)
      </text>
      {top.map((n, i) => {
        const x = i * (w + gap);
        return (
          <g key={i} transform={`translate(${x}, 24)`}>
            <rect width={w} height={h} rx={8} fill={n.kind === "list" ? `${c}30` : `${c}18`} stroke={c} strokeWidth={1.5} strokeDasharray={n.kind === "list" ? "4 3" : undefined} />
            <text x={w / 2} y={h / 2 + 5} textAnchor="middle" className={`fill-text font-mono font-semibold ${n.kind === "list" ? "text-[10px]" : "text-[12px]"}`}>
              {n.kind === "list" ? "sub-list" : n.label}
            </text>
          </g>
        );
      })}
      {top.slice(0, -1).map((_, i) => {
        const x1 = i * (w + gap) + w;
        const x2 = (i + 1) * (w + gap);
        return <line key={i} x1={x1} y1={44} x2={x2} y2={44} className="stroke-text-dim" strokeWidth={1.5} markerEnd="url(#llarrow)" />;
      })}
      <line x1={2 * (w + gap) + w} y1={44} x2={2 * (w + gap) + w + 24} y2={44} className="stroke-text-dim" strokeWidth={1.5} markerEnd="url(#llarrow)" />
      <text x={2 * (w + gap) + w + 28} y={48} className="fill-text-dim text-[10px] font-mono">
        NULL
      </text>

      <line x1={1 * (w + gap) + w / 2} y1={64} x2={1 * (w + gap) + w / 2} y2={108} className="stroke-text-dim" strokeWidth={1.5} markerEnd="url(#llarrow)" />

      <text x={1 * (w + gap)} y={128} className="fill-text-dim text-[11px] font-semibold">
        Sub-list: (b, c)
      </text>
      {child.map((label, i) => {
        const x = (w + gap) + i * (w + gap);
        return (
          <g key={label} transform={`translate(${x}, 138)`}>
            <rect width={w} height={h} rx={8} fill={`${c}18`} stroke={c} strokeWidth={1.5} />
            <text x={w / 2} y={h / 2 + 5} textAnchor="middle" className="fill-text text-[12px] font-mono font-semibold">
              {label}
            </text>
          </g>
        );
      })}
      <line x1={(w + gap) + w} y1={158} x2={(w + gap) * 2} y2={158} className="stroke-text-dim" strokeWidth={1.5} markerEnd="url(#llarrow)" />
      <line x1={(w + gap) * 2 + w} y1={158} x2={(w + gap) * 2 + w + 24} y2={158} className="stroke-text-dim" strokeWidth={1.5} markerEnd="url(#llarrow)" />
      <text x={(w + gap) * 2 + w + 28} y={162} className="fill-text-dim text-[10px] font-mono">
        NULL
      </text>
    </svg>
  );
}
