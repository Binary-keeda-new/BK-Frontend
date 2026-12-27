"use client";

import { ListChecks, Layers, ListOrdered, Gauge, Boxes, HelpCircle, Workflow, Code2 } from "lucide-react";
import { LinkButton } from "@/features/visualizer/components/ui/Button";
import { QuizPanel } from "@/features/visualizer/components/workspace/QuizPanel";
import { CodeBlock } from "@/features/visualizer/components/workspace/CodeBlock";
import { topologicalSortQuiz } from "@/features/visualizer/content/data-structures/graph/blog";

const C_CODE = `#include <stdio.h>
#include <stdbool.h>

#define V 5  // Intro=0, DataStructures=1, DiscreteMath=2, Algorithms=3, Capstone=4

int adj[V][V] = {
    {0,1,1,0,0},  // Intro -> DS, DM
    {0,0,0,1,0},  // DS -> Algorithms
    {0,0,0,1,0},  // DM -> Algorithms
    {0,0,0,0,1},  // Algorithms -> Capstone
    {0,0,0,0,0}   // Capstone
};
bool visited[V] = {false};
int stack[V], top = -1;

void dfs(int curr) {
    visited[curr] = true;
    for (int v = 0; v < V; v++) {
        if (adj[curr][v] && !visited[v]) {
            dfs(v);
        }
    }
    stack[++top] = curr;  // push only after every dependent is finished
}

int main() {
    for (int i = 0; i < V; i++) {
        if (!visited[i]) {
            dfs(i);
        }
    }
    while (top >= 0) {
        printf("%d ", stack[top--]);  // popping reverses the finishing order
    }
    printf("\\n");
    return 0;
}`;

type Color = "accent" | "sky" | "fuchsia" | "emerald" | "amber";

const colorClasses: Record<Color, string> = {
  accent: "bg-accent-soft text-accent",
  sky: "bg-sky-500/10 text-sky-400",
  fuchsia: "bg-fuchsia-500/10 text-fuchsia-400",
  emerald: "bg-emerald-500/10 text-emerald-400",
  amber: "bg-amber-500/10 text-amber-400",
};

function SectionHeading({ icon: Icon, color, children }: { icon: typeof ListChecks; color: Color; children: React.ReactNode }) {
  return (
    <div className="mb-4 flex items-center gap-3">
      <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${colorClasses[color]}`}>
        <Icon size={19} />
      </div>
      <h2 className="text-xl font-bold text-text">{children}</h2>
    </div>
  );
}

const DAG_NODES = [
  { id: "Intro", label: "Intro", x: 70, y: 150 },
  { id: "DS", label: "Data\nStructures", x: 230, y: 70 },
  { id: "DM", label: "Discrete\nMath", x: 230, y: 230 },
  { id: "Algo", label: "Algorithms", x: 400, y: 150 },
  { id: "Cap", label: "Capstone", x: 560, y: 150 },
];
const DAG_EDGES: [string, string][] = [
  ["Intro", "DS"],
  ["Intro", "DM"],
  ["DS", "Algo"],
  ["DM", "Algo"],
  ["Algo", "Cap"],
];

function nodeBoxSize(label: string) {
  const longest = Math.max(...label.split("\n").map((l) => l.length));
  return { w: Math.max(80, longest * 9 + 24), h: label.includes("\n") ? 44 : 34 };
}

function DagDiagram({ order }: { order?: Record<string, number> }) {
  const byId = Object.fromEntries(DAG_NODES.map((n) => [n.id, n]));
  return (
    <svg viewBox="0 0 640 300" className="w-full" style={{ maxWidth: 640 }}>
      <defs>
        <marker id="dag-arrow" viewBox="0 0 10 10" refX={9} refY={5} markerWidth={7} markerHeight={7} orient="auto-start-reverse">
          <path d="M0,0 L10,5 L0,10 z" className="fill-text-dim" />
        </marker>
      </defs>
      {DAG_EDGES.map(([a, b]) => {
        const pa = byId[a];
        const pb = byId[b];
        const { w: wa } = nodeBoxSize(pa.label);
        const { w: wb } = nodeBoxSize(pb.label);
        const x1 = pa.x + wa / 2;
        const x2 = pb.x - wb / 2;
        const midY = (pa.y + pb.y) / 2;
        return <path key={`${a}-${b}`} d={`M ${x1} ${pa.y} C ${(x1 + x2) / 2} ${pa.y}, ${(x1 + x2) / 2} ${pb.y}, ${x2 - 6} ${pb.y}`} fill="none" className="stroke-text-dim" strokeWidth={1.5} markerEnd="url(#dag-arrow)" />;
      })}
      {DAG_NODES.map((n) => {
        const { w, h } = nodeBoxSize(n.label);
        return (
          <g key={n.id}>
            <rect x={n.x - w / 2} y={n.y - h / 2} width={w} height={h} rx={10} className="fill-surface-2 stroke-emerald-400" strokeWidth={2} />
            {n.label.split("\n").map((line, i, arr) => (
              <text key={i} x={n.x} y={n.y + (i - (arr.length - 1) / 2) * 13 + 4} textAnchor="middle" className="fill-text font-mono text-[11px] font-semibold">
                {line}
              </text>
            ))}
            {order?.[n.id] !== undefined && (
              <g transform={`translate(${n.x + w / 2 - 6}, ${n.y - h / 2 - 6})`}>
                <circle r={11} className="fill-accent" />
                <text y={4} textAnchor="middle" className="font-mono text-[11px] font-bold" fill="#1a0a05">
                  {order[n.id]}
                </text>
              </g>
            )}
          </g>
        );
      })}
    </svg>
  );
}

const topoOrder = { Intro: 1, DM: 2, DS: 3, Algo: 4, Cap: 5 };

export function TopologicalSortBlog() {
  return (
    <div className="mb-12 overflow-hidden rounded-2xl border border-border bg-surface">
      <div className="border-b border-border bg-gradient-to-br from-accent-soft/40 via-transparent to-transparent px-6 py-8 sm:px-10">
        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-accent">Graphs, explained</p>
        <h1 className="text-2xl font-bold tracking-tight text-text sm:text-3xl">Topological Sort: an order that respects every dependency</h1>
        <p className="mt-3 text-sm leading-relaxed text-text-muted">
          A visual tour of ordering a Directed Acyclic Graph (DAG) so that every "must come before" edge is
          satisfied, built directly on top of DFS's finishing times.
        </p>
      </div>

      <div className="grid gap-10 p-6 sm:p-10 lg:grid-cols-2">
        <section>
          <SectionHeading icon={ListChecks} color="accent">
            What is Topological Sort?
          </SectionHeading>
          <p className="mb-4 text-sm leading-relaxed text-text-muted">
            Given a directed graph where an edge u → v means "u must come before v", a topological sort produces a
            linear ordering of every vertex that honors ALL of these constraints simultaneously. It only makes
            sense on a <strong className="text-text">DAG</strong>, Directed, Acyclic: a cycle like A → B → C → A
            would demand A before B before C before A, a contradiction no ordering can satisfy.
          </p>
          <div className="rounded-lg border border-dashed border-border-soft bg-bg p-4">
            <DagDiagram />
          </div>
          <p className="mt-2 text-center text-[11px] text-text-dim">Course prerequisites: an edge means "must be taken before"</p>
        </section>

        <section>
          <SectionHeading icon={Layers} color="sky">
            The Algorithm (DFS-based)
          </SectionHeading>
          <div className="grid gap-2">
            {[
              ["1. Run DFS from every unvisited vertex", "Exactly like ordinary DFS, recursing into unvisited neighbors."],
              ["2. When a vertex's DFS call FINISHES", "(every vertex reachable from it has also finished) push it onto the front of the result, or onto a stack."],
              ["3. Repeat until every vertex has been visited", "A vertex only finishes after everything IT points to has finished."],
              ["4. The final order is the reverse of finishing order", "Since a vertex finishes AFTER its dependents, reversing puts it BEFORE them, exactly the required property."],
            ].map(([t, d]) => (
              <div key={t} className="rounded-lg border border-sky-500/20 bg-sky-500/5 p-3">
                <p className="font-mono text-sm font-semibold text-sky-300">{t}</p>
                <p className="mt-0.5 text-xs leading-relaxed text-text-muted">{d}</p>
              </div>
            ))}
          </div>
        </section>
      </div>

      <div className="border-t border-border px-6 py-10 sm:px-10">
        <SectionHeading icon={ListOrdered} color="fuchsia">
          Worked Example
        </SectionHeading>
        <p className="mb-4 text-sm leading-relaxed text-text-muted">
          DAG: Intro → Data Structures, Intro → Discrete Math, Data Structures → Algorithms, Discrete Math →
          Algorithms, Algorithms → Capstone. Running DFS from Intro first:
        </p>
        <div className="rounded-lg border border-dashed border-border-soft bg-bg p-4">
          <DagDiagram order={topoOrder} />
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div className="rounded-lg border border-border-soft bg-surface-2/40 p-4">
            <p className="mb-1 text-sm font-semibold text-text">DFS finishing order</p>
            <p className="font-mono text-sm text-text-muted">Capstone, Algorithms, Data Structures, Discrete Math, Intro</p>
            <p className="mt-1 text-xs text-text-dim">Capstone finishes first (no outgoing edges); Intro finishes last (everything is reachable from it).</p>
          </div>
          <div className="rounded-lg border border-emerald-500/20 bg-emerald-500/5 p-4">
            <p className="mb-1 text-sm font-semibold text-emerald-300">Reversed = Topological order</p>
            <p className="font-mono text-sm text-text">Intro, Discrete Math, Data Structures, Algorithms, Capstone</p>
            <p className="mt-1 text-xs text-text-dim">Every prerequisite edge points forward: Intro before DS and DM, both before Algorithms, Algorithms before Capstone.</p>
          </div>
        </div>
        <div className="mt-4 rounded-lg border border-amber-500/20 bg-amber-500/5 p-4">
          <p className="mb-1 text-sm font-semibold text-text">Not unique: a second valid order</p>
          <p className="font-mono text-sm text-text-muted">Intro, Data Structures, Discrete Math, Algorithms, Capstone</p>
          <p className="mt-1 text-xs leading-relaxed text-text-dim">
            Data Structures and Discrete Math have no edge (or path) between them in either direction, they're
            independent, so swapping their positions is still perfectly valid. Whenever a DAG has two vertices
            like this, more than one correct topological order exists.
          </p>
        </div>
      </div>

      <div className="border-t border-border px-6 py-10 sm:px-10">
        <SectionHeading icon={Gauge} color="amber">
          Complexity
        </SectionHeading>
        <div className="rounded-lg border border-amber-500/20 bg-amber-500/5 p-4">
          <p className="mb-1 text-sm font-semibold text-text">Time: O(V + E), same as DFS</p>
          <p className="text-xs leading-relaxed text-text-muted">
            Topological sort adds no extra traversal of its own, it's a single DFS pass that happens to record each
            vertex's finishing position, plus one O(V) reversal of the result list at the end. The total cost is
            exactly DFS's own O(V + E) bound.
          </p>
        </div>
      </div>

      <div className="border-t border-border bg-emerald-500/5 px-6 py-10 sm:px-10">
        <SectionHeading icon={Boxes} color="emerald">
          Applications
        </SectionHeading>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {[
            ["Package Managers", "Install every dependency before the package that needs it, exactly a topological order of the dependency DAG."],
            ["Build Systems", "Compile source files in an order that respects #include/import dependencies between them."],
            ["Course Scheduling", "The example on this page: take prerequisite courses before the courses that require them."],
            ["Spreadsheet Recalculation", "Recompute formula cells in an order where every cell is evaluated only after every cell it depends on."],
          ].map(([title, body]) => (
            <div key={title} className="rounded-lg border border-emerald-500/20 bg-bg p-4">
              <p className="mb-1 text-sm font-semibold text-emerald-300">{title}</p>
              <p className="text-xs leading-relaxed text-text-muted">{body}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="border-t border-border px-6 py-10 sm:px-10">
        <SectionHeading icon={Code2} color="fuchsia">
          C Implementation
        </SectionHeading>
        <p className="mb-4 text-sm leading-relaxed text-text-muted">
          Runs DFS from every unvisited node on the course-prerequisite DAG, pushing each node onto a stack only
          after all its dependents finish, then pops the stack to get a valid order.
        </p>
        <div className="overflow-hidden rounded-lg border border-border-soft">
          <CodeBlock code={C_CODE} language="c" />
        </div>
      </div>

      <div className="border-t border-border bg-sky-500/5 px-6 py-8 sm:px-10">
        <SectionHeading icon={Workflow} color="sky">
          Keep Exploring
        </SectionHeading>
        <p className="mb-5 text-sm leading-relaxed text-text-muted">
          Topological sort is built directly on DFS, revisit that card for the full traversal mechanics, or see a
          real interactive graph algorithm built on this same architecture.
        </p>
        <div className="flex flex-wrap gap-3">
          <LinkButton href="/user/visualizer/data-structures/graph/dfs" variant="primary">
            Revisit DFS
          </LinkButton>
          <LinkButton href="/user/visualizer/data-structures/tree/minimum-spanning-tree" variant="secondary">
            Visualize Minimum Spanning Tree
          </LinkButton>
        </div>
      </div>

      <div className="border-t border-border px-6 py-10 sm:px-10">
        <SectionHeading icon={HelpCircle} color="accent">
          Test Your Understanding
        </SectionHeading>
        <p className="mb-6 text-sm leading-relaxed text-text-muted">7 questions covering everything above.</p>
        <QuizPanel questions={topologicalSortQuiz} language="c" />
      </div>
    </div>
  );
}
