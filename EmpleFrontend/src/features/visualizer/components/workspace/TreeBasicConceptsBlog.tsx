"use client";

import { GitBranch, Layers, ListTree, Boxes, HelpCircle, Workflow } from "lucide-react";
import { LinkButton } from "@/features/visualizer/components/ui/Button";
import { QuizPanel } from "@/features/visualizer/components/workspace/QuizPanel";
import { treeConceptsQuiz } from "@/features/visualizer/content/data-structures/tree/blog";

type Color = "accent" | "sky" | "fuchsia" | "emerald" | "amber" | "violet";

const colorClasses: Record<Color, string> = {
  accent: "bg-accent-soft text-accent",
  sky: "bg-sky-500/10 text-sky-400",
  fuchsia: "bg-fuchsia-500/10 text-fuchsia-400",
  emerald: "bg-emerald-500/10 text-emerald-400",
  amber: "bg-amber-500/10 text-amber-400",
  violet: "bg-violet-500/10 text-violet-400",
};

const strokeHex: Record<Color, string> = {
  accent: "var(--accent, #e8603c)",
  sky: "#38bdf8",
  fuchsia: "#e879f9",
  emerald: "#34d399",
  amber: "#fbbf24",
  violet: "#a78bfa",
};

function SectionHeading({ icon: Icon, color, children }: { icon: typeof GitBranch; color: Color; children: React.ReactNode }) {
  return (
    <div className="mb-4 flex items-center gap-3">
      <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${colorClasses[color]}`}>
        <Icon size={19} />
      </div>
      <h2 className="text-xl font-bold text-text">{children}</h2>
    </div>
  );
}

interface DiagNode {
  id: string;
  label: string;
  x: number;
  y: number;
  parentId?: string;
  dashed?: boolean;
}

function nodeBoxSize(label: string) {
  const w = Math.max(36, label.length * 9 + 20);
  return { w, h: 36 };
}

function MiniTreeDiagram({
  nodes,
  color = "accent",
  width = 320,
  height = 180,
  highlight,
}: {
  nodes: DiagNode[];
  color?: Color;
  width?: number;
  height?: number;
  /** Node ids to ring in emerald regardless of `color` (e.g. leaves). */
  highlight?: string[];
}) {
  const byId = Object.fromEntries(nodes.map((n) => [n.id, n]));
  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="w-full" style={{ maxWidth: width }}>
      {nodes.map((n) => {
        if (!n.parentId) return null;
        const p = byId[n.parentId];
        if (!p) return null;
        return (
          <line
            key={`e-${n.id}`}
            x1={p.x}
            y1={p.y}
            x2={n.x}
            y2={n.y}
            stroke="currentColor"
            className="text-border-soft"
            strokeWidth={1.5}
            strokeDasharray={n.dashed ? "4 3" : undefined}
          />
        );
      })}
      {nodes.map((n) => {
        const { w, h } = nodeBoxSize(n.label);
        const isHighlighted = highlight?.includes(n.id);
        return (
          <g key={n.id}>
            <rect
              x={n.x - w / 2}
              y={n.y - h / 2}
              width={w}
              height={h}
              rx={h / 2}
              fill="currentColor"
              className="text-surface-2"
              stroke={isHighlighted ? strokeHex.emerald : strokeHex[color]}
              strokeWidth={2}
            />
            <text x={n.x} y={n.y + 4} textAnchor="middle" className="fill-text font-mono text-[12px] font-semibold">
              {n.label}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

function TerminologyDiagram() {
  const a = { x: 260, y: 60 };
  const b = { x: 160, y: 155 };
  const c = { x: 380, y: 155 };
  const d = { x: 110, y: 250 };
  const e = { x: 250, y: 250 };
  const f = { x: 110, y: 345 };
  const r = 21;
  const levels = [60, 155, 250, 345];

  const edges: [typeof a, typeof a][] = [
    [a, b],
    [a, c],
    [b, d],
    [b, e],
    [d, f],
  ];

  const subtreeBox = { x: 89, y: 134, w: 182, h: 232 };
  const edgeMid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
  const rulerX = 40;
  const bracketX = 430;

  const Node = ({ p, label, leaf }: { p: { x: number; y: number }; label: string; leaf?: boolean }) => (
    <g>
      <circle cx={p.x} cy={p.y} r={r} fill="currentColor" className="text-surface-2" stroke={leaf ? strokeHex.emerald : strokeHex.sky} strokeWidth={2.5} />
      <text x={p.x} y={p.y + 5} textAnchor="middle" className="fill-text font-mono text-[16px] font-semibold">
        {label}
      </text>
    </g>
  );

  return (
    <svg viewBox="0 0 520 410" className="w-full" style={{ maxWidth: 580 }}>
      {edges.map(([p1, p2], i) => (
        <line key={i} x1={p1.x} y1={p1.y} x2={p2.x} y2={p2.y} stroke="currentColor" className="text-border-soft" strokeWidth={2} />
      ))}

      <rect x={subtreeBox.x} y={subtreeBox.y} width={subtreeBox.w} height={subtreeBox.h} rx={12} fill="none" stroke={strokeHex.fuchsia} strokeWidth={2} strokeDasharray="6 5" />
      <text x={subtreeBox.x + subtreeBox.w / 2} y={subtreeBox.y + subtreeBox.h + 22} textAnchor="middle" className="fill-fuchsia-400 font-mono text-[14px] font-bold">
        subtree
      </text>

      <rect x={edgeMid.x - 22} y={edgeMid.y - 12} width={44} height={20} rx={5} className="fill-bg" />
      <text x={edgeMid.x} y={edgeMid.y + 5} textAnchor="middle" className="fill-text-dim font-mono text-[13px] font-semibold">
        edge
      </text>

      <text x={c.x} y={c.y + r + 22} textAnchor="middle" className="fill-emerald-400 font-mono text-[14px] font-bold">
        leaf
      </text>

      <g transform={`translate(${a.x}, ${a.y - r - 20})`}>
        <rect x={-24} y={-13} width={48} height={22} rx={6} className="fill-accent" />
        <text x={0} y={3} textAnchor="middle" className="font-mono text-[13px] font-bold" fill="#1a0a05">
          ROOT
        </text>
      </g>

      {/* depth ruler */}
      <text x={rulerX} y={20} textAnchor="middle" className="fill-text-dim font-mono text-[13px] font-bold">
        depth
      </text>
      {levels.map((y, i) => (
        <g key={i}>
          <line x1={rulerX - 10} y1={y} x2={rulerX + 10} y2={y} className="stroke-text-dim" strokeWidth={2} />
          <text x={rulerX} y={y + 5} textAnchor="middle" className="fill-text-dim font-mono text-[14px] font-semibold">
            {i}
          </text>
        </g>
      ))}

      {/* height bracket, root level to F's level */}
      <path
        d={`M ${bracketX - 8} ${levels[0]} H ${bracketX} V ${levels[3]} H ${bracketX - 8}`}
        fill="none"
        className="stroke-amber-400"
        strokeWidth={2}
      />
      <text x={bracketX + 12} y={(levels[0] + levels[3]) / 2 - 8} textAnchor="start" className="fill-amber-400 font-mono text-[13px] font-bold">
        height
      </text>
      <text x={bracketX + 12} y={(levels[0] + levels[3]) / 2 + 12} textAnchor="start" className="fill-amber-400 font-mono text-[13px] font-bold">
        = 3
      </text>

      <Node p={a} label="A" />
      <Node p={b} label="B" />
      <Node p={c} label="C" leaf />
      <Node p={d} label="D" />
      <Node p={e} label="E" leaf />
      <Node p={f} label="F" leaf />
    </svg>
  );
}

const generalTreeNodes: DiagNode[] = [
  { id: "root", label: "Docs", x: 190, y: 30 },
  { id: "photos", label: "Photos", x: 70, y: 105, parentId: "root" },
  { id: "work", label: "Work", x: 190, y: 105, parentId: "root" },
  { id: "music", label: "Music", x: 310, y: 105, parentId: "root" },
  { id: "p23", label: "2023", x: 35, y: 180, parentId: "photos" },
  { id: "p24", label: "2024", x: 110, y: 180, parentId: "photos" },
];

const orgChartNodes: DiagNode[] = [
  { id: "ceo", label: "CEO", x: 200, y: 30 },
  { id: "eng", label: "Eng", x: 90, y: 105, parentId: "ceo" },
  { id: "sales", label: "Sales", x: 200, y: 105, parentId: "ceo" },
  { id: "mktg", label: "Mktg", x: 315, y: 105, parentId: "ceo" },
  { id: "d1", label: "D1", x: 40, y: 180, parentId: "eng" },
  { id: "d2", label: "D2", x: 90, y: 180, parentId: "eng" },
  { id: "d3", label: "D3", x: 140, y: 180, parentId: "eng" },
];


const binaryTreeNodes: DiagNode[] = [
  { id: "1", label: "1", x: 160, y: 30 },
  { id: "2", label: "2", x: 90, y: 95, parentId: "1" },
  { id: "3", label: "3", x: 230, y: 95, parentId: "1" },
  { id: "4", label: "4", x: 55, y: 160, parentId: "2" },
  { id: "5", label: "5", x: 125, y: 160, parentId: "2" },
  { id: "6", label: "6", x: 195, y: 160, parentId: "3" },
  { id: "7", label: "7", x: 265, y: 160, parentId: "3" },
];

const bstNodes: DiagNode[] = [
  { id: "8", label: "8", x: 160, y: 30 },
  { id: "3", label: "3", x: 90, y: 95, parentId: "8" },
  { id: "10", label: "10", x: 230, y: 95, parentId: "8" },
  { id: "1", label: "1", x: 55, y: 160, parentId: "3" },
  { id: "6", label: "6", x: 125, y: 160, parentId: "3" },
  { id: "14", label: "14", x: 265, y: 160, parentId: "10" },
];

const heapNodes: DiagNode[] = [
  { id: "1", label: "1", x: 160, y: 30 },
  { id: "3", label: "3", x: 90, y: 95, parentId: "1" },
  { id: "2", label: "2", x: 230, y: 95, parentId: "1" },
  { id: "7", label: "7", x: 55, y: 160, parentId: "3" },
  { id: "8", label: "8", x: 125, y: 160, parentId: "3" },
  { id: "4", label: "4", x: 195, y: 160, parentId: "2" },
];

const trieNodes: DiagNode[] = [
  { id: "root", label: "•", x: 160, y: 28 },
  { id: "c", label: "c", x: 90, y: 95, parentId: "root" },
  { id: "d", label: "d", x: 230, y: 95, parentId: "root" },
  { id: "ca", label: "a", x: 60, y: 162, parentId: "c" },
  { id: "do", label: "o", x: 230, y: 162, parentId: "d" },
  { id: "cat", label: "t*", x: 30, y: 222, parentId: "ca" },
  { id: "car", label: "r*", x: 100, y: 222, parentId: "ca" },
  { id: "dog", label: "g*", x: 230, y: 222, parentId: "do" },
];

const rightRotationBefore: DiagNode[] = [
  { id: "n30", label: "30", x: 90, y: 25 },
  { id: "n20", label: "20", x: 55, y: 85, parentId: "n30" },
  { id: "n10", label: "10", x: 30, y: 145, parentId: "n20" },
];

const rightRotationAfter: DiagNode[] = [
  { id: "n20", label: "20", x: 90, y: 25 },
  { id: "n10", label: "10", x: 50, y: 90, parentId: "n20" },
  { id: "n30", label: "30", x: 130, y: 90, parentId: "n20" },
];

const leftRotationBefore: DiagNode[] = [
  { id: "n10", label: "10", x: 60, y: 25 },
  { id: "n20", label: "20", x: 100, y: 85, parentId: "n10" },
  { id: "n30", label: "30", x: 130, y: 145, parentId: "n20" },
];

const leftRotationAfter: DiagNode[] = [
  { id: "n20", label: "20", x: 90, y: 25 },
  { id: "n10", label: "10", x: 50, y: 90, parentId: "n20" },
  { id: "n30", label: "30", x: 130, y: 90, parentId: "n20" },
];

export function TreeBasicConceptsBlog() {
  return (
    <div className="mb-12 overflow-hidden rounded-2xl border border-border bg-surface">
      <div className="border-b border-border bg-gradient-to-br from-accent-soft/40 via-transparent to-transparent px-6 py-8 sm:px-10">
        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-accent">Trees, explained</p>
        <h1 className="text-2xl font-bold tracking-tight text-text sm:text-3xl">
          Hierarchies, not lines: the shape that makes search, sorting, and lookups fast
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-text-muted">
          A visual tour of what a tree is, the vocabulary used to describe one, and the major families of trees,
          general trees, binary trees, BSTs, heaps, tries, and B-Trees, each shaped for a different job.
        </p>
      </div>

      <div className="grid gap-10 p-6 sm:p-10 lg:grid-cols-2">
        <section>
          <SectionHeading icon={GitBranch} color="accent">
            What is a Tree?
          </SectionHeading>
          <p className="mb-4 text-sm leading-relaxed text-text-muted">
            A <strong className="text-text">tree</strong> is a hierarchical data structure: a single{" "}
            <strong className="text-text">root</strong> node, with every other node reachable from it through
            exactly one path of <strong className="text-text">edges</strong>. Unlike a linked list (one chain),
            a tree branches, a node can have multiple <strong className="text-text">children</strong>, and every
            node except the root has exactly one <strong className="text-text">parent</strong>. A node with no
            children is a <strong className="text-text">leaf</strong>.
          </p>
          <div className="rounded-lg border border-dashed border-border-soft bg-bg p-4">
            <MiniTreeDiagram nodes={generalTreeNodes} color="accent" width={380} height={210} highlight={["work", "music", "p23", "p24"]} />
          </div>
          <p className="mt-2 text-center text-[11px] text-text-dim">A file system: Docs is the root, Photos/Work/Music are its children, 2023/2024 are leaves</p>
        </section>

        <section>
          <SectionHeading icon={Layers} color="sky">
            Key Terminology
          </SectionHeading>
          <div className="grid gap-2">
            {[
              ["Root", "The single topmost node, has no parent"],
              ["Edge", "The connection between a parent and a child"],
              ["Leaf", "A node with no children"],
              ["Height", "The number of edges on the longest path from a node down to a leaf"],
              ["Depth", "The number of edges from the root down to a given node"],
              ["Subtree", "A node together with all of its descendants"],
            ].map(([term, def]) => (
              <div key={term} className="rounded-lg border border-sky-500/20 bg-sky-500/5 p-3">
                <p className="font-mono text-sm font-semibold text-sky-300">{term}</p>
                <p className="mt-0.5 text-xs leading-relaxed text-text-muted">{def}</p>
              </div>
            ))}
          </div>
        </section>
      </div>

      <div className="border-t border-border px-6 py-8 sm:px-10">
        <SectionHeading icon={Layers} color="sky">
          Worked Example: One Tree, Every Term
        </SectionHeading>
        <div className="flex justify-center rounded-lg border border-dashed border-border-soft bg-bg p-4">
          <TerminologyDiagram />
        </div>
      </div>

      <div className="border-t border-border px-6 py-10 sm:px-10">
        <SectionHeading icon={ListTree} color="fuchsia">
          Types of Trees
        </SectionHeading>

        <div className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-lg border border-border-soft bg-surface-2/40 p-5">
            <p className="mb-2 text-sm font-semibold text-text">General Tree</p>
            <p className="mb-3 text-xs leading-relaxed text-text-muted">
              Each node may have <strong className="text-text">any number</strong> of children. File systems, DOM
              trees, and org charts are all general trees, there's no cap on branching.
            </p>
            <div className="flex justify-center rounded-lg border border-dashed border-border-soft bg-bg p-4">
              <MiniTreeDiagram nodes={orgChartNodes} color="fuchsia" width={380} height={210} highlight={["sales", "mktg", "d1", "d2", "d3"]} />
            </div>
            <p className="mt-2 text-center text-[11px] text-text-dim">An org chart: CEO has 3 children, Eng alone has 3 children of its own, no cap per node</p>
          </div>
          <div className="rounded-lg border border-border-soft bg-surface-2/40 p-5">
            <p className="mb-2 text-sm font-semibold text-text">Binary Tree</p>
            <p className="mb-3 text-xs leading-relaxed text-text-muted">
              Every node has <strong className="text-text">at most 2 children</strong>, conventionally called{" "}
              <span className="font-mono text-text">left</span> and <span className="font-mono text-text">right</span>.
              This cap is what makes BSTs and heaps possible.
            </p>
            <div className="flex justify-center rounded-lg border border-dashed border-border-soft bg-bg p-4">
              <MiniTreeDiagram nodes={binaryTreeNodes} color="sky" />
            </div>
          </div>

          <div className="rounded-lg border border-border-soft bg-surface-2/40 p-5">
            <p className="mb-2 text-sm font-semibold text-text">Binary Search Tree (BST)</p>
            <p className="mb-3 text-xs leading-relaxed text-text-muted">
              A binary tree with an ordering rule: for every node, everything in its{" "}
              <strong className="text-text">left</strong> subtree is smaller, everything in its{" "}
              <strong className="text-text">right</strong> subtree is larger. This makes search, insert, and
              delete O(log n) on a balanced BST.
            </p>
            <div className="flex justify-center rounded-lg border border-dashed border-border-soft bg-bg p-4">
              <MiniTreeDiagram nodes={bstNodes} color="emerald" />
            </div>
            <p className="mt-2 text-center text-[11px] text-text-dim">Left of 8 (all &lt; 8): 3, 1, 6. Right of 8 (all &gt; 8): 10, 14</p>
          </div>

          <div className="rounded-lg border border-border-soft bg-surface-2/40 p-5">
            <p className="mb-2 text-sm font-semibold text-text">Heap (Min / Max)</p>
            <p className="mb-3 text-xs leading-relaxed text-text-muted">
              A <strong className="text-text">complete</strong> binary tree where every parent is smaller (min-heap)
              or larger (max-heap) than its children. The root is always the minimum/maximum, giving O(1)
              find-min/max and O(log n) insert/extract, the backbone of a priority queue.
            </p>
            <div className="flex justify-center rounded-lg border border-dashed border-border-soft bg-bg p-4">
              <MiniTreeDiagram nodes={heapNodes} color="amber" />
            </div>
            <p className="mt-2 text-center text-[11px] text-text-dim">Min-heap: every parent &le; its children (1 &le; 3,2; 3 &le; 7,8; 2 &le; 4)</p>
          </div>

          <div className="rounded-lg border border-border-soft bg-surface-2/40 p-5">
            <p className="mb-2 text-sm font-semibold text-text">Trie (Prefix Tree)</p>
            <p className="mb-3 text-xs leading-relaxed text-text-muted">
              Each edge represents one character; words sharing a prefix share the same path from the root. Built
              for fast prefix search, autocomplete, and spell-check, lookup cost depends on the word's length, not
              how many words are stored.
            </p>
            <div className="flex justify-center rounded-lg border border-dashed border-border-soft bg-bg p-4">
              <MiniTreeDiagram nodes={trieNodes} color="violet" height={250} highlight={["cat", "car", "dog"]} />
            </div>
            <p className="mt-2 text-center text-[11px] text-text-dim">Stores "cat", "car", "dog" (* marks a complete word)</p>
          </div>

          <div className="rounded-lg border border-border-soft bg-surface-2/40 p-5 lg:col-span-2">
            <p className="mb-2 text-sm font-semibold text-text">AVL Tree (Self-Balancing)</p>
            <p className="mb-4 text-xs leading-relaxed text-text-muted">
              A plain BST can degrade into a linked list (O(n) operations) if keys arrive in sorted order. An{" "}
              <strong className="text-text">AVL tree</strong> prevents this by tracking a{" "}
              <strong className="text-text">balance factor</strong> (height of left subtree minus height of right
              subtree) at every node. Whenever an insert or delete pushes that balance factor outside{" "}
              <span className="font-mono text-text">[-1, 1]</span>, the tree performs a{" "}
              <strong className="text-text">rotation</strong>, a local restructuring that restores balance in O(1)
              time, guaranteeing every operation stays O(log n) even in the worst case.
            </p>
            <div className="grid gap-6 sm:grid-cols-2">
              <div className="rounded-lg border border-dashed border-border-soft bg-bg p-4">
                <p className="mb-2 text-center text-xs font-semibold text-text">Right Rotation (fixes a Left-Left imbalance)</p>
                <div className="flex items-center justify-center gap-3">
                  <MiniTreeDiagram nodes={rightRotationBefore} color="amber" width={140} height={170} />
                  <span className="shrink-0 font-mono text-xl text-text-dim">&rarr;</span>
                  <MiniTreeDiagram nodes={rightRotationAfter} color="emerald" width={160} height={120} />
                </div>
                <p className="mt-2 text-center text-[11px] text-text-dim">30 is left-heavy (20, then 10 further left). Rotating right around 30 makes 20 the new root.</p>
              </div>
              <div className="rounded-lg border border-dashed border-border-soft bg-bg p-4">
                <p className="mb-2 text-center text-xs font-semibold text-text">Left Rotation (fixes a Right-Right imbalance)</p>
                <div className="flex items-center justify-center gap-3">
                  <MiniTreeDiagram nodes={leftRotationBefore} color="amber" width={160} height={170} />
                  <span className="shrink-0 font-mono text-xl text-text-dim">&rarr;</span>
                  <MiniTreeDiagram nodes={leftRotationAfter} color="emerald" width={160} height={120} />
                </div>
                <p className="mt-2 text-center text-[11px] text-text-dim">10 is right-heavy (20, then 30 further right). Rotating left around 10 makes 20 the new root.</p>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-6 rounded-lg border border-border-soft bg-surface-2/40 p-5">
          <p className="mb-2 text-sm font-semibold text-text">Full, Complete, and Perfect Binary Trees</p>
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-lg border border-border-soft bg-bg p-3">
              <p className="mb-1 text-xs font-semibold text-text">Full</p>
              <p className="text-xs leading-relaxed text-text-muted">Every node has 0 or 2 children, never exactly 1.</p>
            </div>
            <div className="rounded-lg border border-border-soft bg-bg p-3">
              <p className="mb-1 text-xs font-semibold text-text">Complete</p>
              <p className="text-xs leading-relaxed text-text-muted">Every level is full except possibly the last, which fills left to right (a heap's shape).</p>
            </div>
            <div className="rounded-lg border border-border-soft bg-bg p-3">
              <p className="mb-1 text-xs font-semibold text-text">Perfect</p>
              <p className="text-xs leading-relaxed text-text-muted">Full AND every leaf sits at the same depth, the most "symmetric" shape.</p>
            </div>
          </div>
        </div>

        <div className="mt-6 rounded-lg border border-border-soft bg-surface-2/40 p-5">
          <p className="mb-2 text-sm font-semibold text-text">B-Tree / B+ Tree</p>
          <p className="text-xs leading-relaxed text-text-muted">
            Unlike a binary tree, a single B-Tree node holds <strong className="text-text">many</strong> keys and
            children (dozens or more), keeping the whole tree very shallow. Since disk/page reads are far slower
            than memory access, minimizing tree HEIGHT (not comparisons) is what matters, every node read maps to
            one disk block. This is why databases and file systems index their data with B-Trees (or the B+ Tree
            variant), not plain BSTs.
          </p>
        </div>
      </div>

      <div className="border-t border-border bg-emerald-500/5 px-6 py-10 sm:px-10">
        <SectionHeading icon={Boxes} color="emerald">
          Applications of Trees
        </SectionHeading>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {[
            ["File Systems", "Folders contain files and subfolders, a general tree where the root is the drive/volume."],
            ["The DOM (web pages)", "Every HTML element is a node, nested inside its parent element, a tree the browser renders and scripts traverse."],
            ["Database Indexing", "B-Trees and B+ Trees let databases find a row among millions in just a handful of disk reads."],
            ["Decision Trees (ML)", "Each internal node is a yes/no question on a feature; each leaf is a predicted class or value."],
            ["Huffman Coding", "Builds a binary tree from character frequencies to assign shorter codes to common characters, the basis of many compression formats."],
            ["Autocomplete / Spell-check", "A trie stores the dictionary so every keystroke narrows the search to one subtree."],
          ].map(([title, body]) => (
            <div key={title} className="rounded-lg border border-emerald-500/20 bg-bg p-4">
              <p className="mb-1 text-sm font-semibold text-emerald-300">{title}</p>
              <p className="text-xs leading-relaxed text-text-muted">{body}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="border-t border-border bg-sky-500/5 px-6 py-8 sm:px-10">
        <SectionHeading icon={Workflow} color="sky">
          Try It Yourself
        </SectionHeading>
        <p className="mb-5 text-sm leading-relaxed text-text-muted">
          See two classic tree/graph algorithms race to the same answer: Kruskal's and Prim's both build a Minimum
          Spanning Tree, just by exploring the graph in a completely different order.
        </p>
        <div className="flex flex-wrap gap-3">
          <LinkButton href="/user/visualizer/data-structures/tree/minimum-spanning-tree" variant="primary">
            Visualize Minimum Spanning Tree
          </LinkButton>
        </div>
      </div>

      <div className="border-t border-border px-6 py-10 sm:px-10">
        <SectionHeading icon={HelpCircle} color="accent">
          Test Your Understanding
        </SectionHeading>
        <p className="mb-6 text-sm leading-relaxed text-text-muted">9 questions covering everything above.</p>
        <QuizPanel questions={treeConceptsQuiz} language="c" />
      </div>
    </div>
  );
}
