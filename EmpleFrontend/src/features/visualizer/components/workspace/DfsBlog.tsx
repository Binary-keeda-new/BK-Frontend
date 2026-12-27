"use client";

import { Route, Layers, ListOrdered, Gauge, Boxes, HelpCircle, Workflow, ArrowLeftRight, Code2 } from "lucide-react";
import { LinkButton } from "@/features/visualizer/components/ui/Button";
import { QuizPanel } from "@/features/visualizer/components/workspace/QuizPanel";
import { CodeBlock } from "@/features/visualizer/components/workspace/CodeBlock";
import { dfsQuiz } from "@/features/visualizer/content/data-structures/graph/blog";

const C_CODE = `#include <stdio.h>
#include <stdbool.h>

#define V 6  // A=0, B=1, C=2, D=3, E=4, F=5

int adj[V][V] = {
    {0,1,1,0,0,0},
    {1,0,1,1,0,0},
    {1,1,0,1,1,0},
    {0,1,1,0,1,1},
    {0,0,1,1,0,1},
    {0,0,0,1,1,0}
};
bool visited[V] = {false};

void dfs(int curr) {
    visited[curr] = true;
    printf("%d ", curr);
    for (int v = 0; v < V; v++) {
        if (adj[curr][v] && !visited[v]) {
            dfs(v);
        }
    }
}

int main() {
    dfs(0);  // start at A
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

function SectionHeading({ icon: Icon, color, children }: { icon: typeof Route; color: Color; children: React.ReactNode }) {
  return (
    <div className="mb-4 flex items-center gap-3">
      <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${colorClasses[color]}`}>
        <Icon size={19} />
      </div>
      <h2 className="text-xl font-bold text-text">{children}</h2>
    </div>
  );
}

const GRAPH_NODES = [
  { id: "A", x: 70, y: 70 },
  { id: "B", x: 230, y: 40 },
  { id: "C", x: 150, y: 160 },
  { id: "D", x: 330, y: 140 },
  { id: "E", x: 260, y: 240 },
  { id: "F", x: 410, y: 220 },
];
const GRAPH_EDGES: [string, string][] = [
  ["A", "B"],
  ["A", "C"],
  ["B", "C"],
  ["B", "D"],
  ["C", "D"],
  ["C", "E"],
  ["D", "E"],
  ["D", "F"],
  ["E", "F"],
];

function GraphDiagram({ order, size = 460 }: { order?: Record<string, number>; size?: number }) {
  const byId = Object.fromEntries(GRAPH_NODES.map((n) => [n.id, n]));
  const scale = size / 460;
  return (
    <svg viewBox="0 0 460 300" className="w-full" style={{ maxWidth: size }}>
      {GRAPH_EDGES.map(([a, b]) => (
        <line key={`${a}-${b}`} x1={byId[a].x} y1={byId[a].y} x2={byId[b].x} y2={byId[b].y} strokeWidth={1.5 / scale} className="stroke-border-soft" />
      ))}
      {GRAPH_NODES.map((n) => (
        <g key={n.id}>
          <circle cx={n.x} cy={n.y} r={20} className="fill-surface-2 stroke-fuchsia-400" strokeWidth={2} />
          <text x={n.x} y={n.y + 5} textAnchor="middle" className="fill-text font-mono text-[14px] font-semibold">
            {n.id}
          </text>
          {order?.[n.id] !== undefined && (
            <g transform={`translate(${n.x + 16}, ${n.y - 16})`}>
              <circle r={10} className="fill-accent" />
              <text y={4} textAnchor="middle" className="font-mono text-[10px] font-bold" fill="#1a0a05">
                {order[n.id]}
              </text>
            </g>
          )}
        </g>
      ))}
    </svg>
  );
}

const dfsOrder = { A: 1, C: 2, E: 3, F: 4, D: 5, B: 6 };
const bfsOrder = { A: 1, B: 2, C: 3, D: 4, E: 5, F: 6 };

const dfsSteps: string[] = [
  "Visit A. Neighbors (reverse-alphabetical): C, B. Go to C first.",
  "Visit C. Unvisited neighbors (reverse order): E, D, B, A. Go to E first.",
  "Visit E. Unvisited neighbors (reverse order): F, D, C. Go to F first.",
  "Visit F. Unvisited neighbors (reverse order): E, D. E is visited, next is D.",
  "Visit D. Unvisited neighbors (reverse order): F, E, C, B. F, E, C all visited, next is B.",
  "Visit B. Unvisited neighbors: none (A, C, D all visited). Backtrack all the way up, done.",
];

export function DfsBlog() {
  return (
    <div className="mb-12 overflow-hidden rounded-2xl border border-border bg-surface">
      <div className="border-b border-border bg-gradient-to-br from-accent-soft/40 via-transparent to-transparent px-6 py-8 sm:px-10">
        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-accent">Graphs, explained</p>
        <h1 className="text-2xl font-bold tracking-tight text-text sm:text-3xl">Depth-First Search: commit, then backtrack</h1>
        <p className="mt-3 text-sm leading-relaxed text-text-muted">
          A visual tour of DFS, the traversal that dives as deep as possible down one path before ever
          backtracking, using a stack (explicit, or the call stack via recursion), and why that produces a
          completely different visit order than BFS on the identical graph.
        </p>
      </div>

      <div className="grid gap-10 p-6 sm:p-10 lg:grid-cols-2">
        <section>
          <SectionHeading icon={Route} color="accent">
            What is DFS?
          </SectionHeading>
          <p className="mb-4 text-sm leading-relaxed text-text-muted">
            DFS visits a node, then immediately recurses into an unvisited neighbor, then THAT neighbor's unvisited
            neighbor, and so on, going as deep as the graph allows. Only when a node has no unvisited neighbors
            left does it <strong className="text-text">backtrack</strong> to try the next option at the previous
            level. The mechanism is a <strong className="text-text">stack</strong>, most commonly the implicit call
            stack of a recursive function.
          </p>
          <div className="rounded-lg border border-dashed border-border-soft bg-bg p-4">
            <GraphDiagram order={dfsOrder} />
          </div>
          <p className="mt-2 text-center text-[11px] text-text-dim">DFS from A (neighbors explored reverse-alphabetically): visit order shown as orange badges</p>
        </section>

        <section>
          <SectionHeading icon={Layers} color="sky">
            The Algorithm (recursive)
          </SectionHeading>
          <div className="grid gap-2">
            {[
              ["1. Visit the current node", "Mark it visited right away."],
              ["2. For each neighbor of the current node", "If that neighbor is unvisited, recursively call DFS on it."],
              ["3. When all neighbors are exhausted", "The call returns, control backtracks to whichever call made it, which then tries ITS next unvisited neighbor."],
              ["4. Repeat from an unvisited node", "If any nodes remain unreached, start a fresh DFS from one of them (handles disconnected graphs)."],
            ].map(([t, d]) => (
              <div key={t} className="rounded-lg border border-sky-500/20 bg-sky-500/5 p-3">
                <p className="font-mono text-sm font-semibold text-sky-300">{t}</p>
                <p className="mt-0.5 text-xs leading-relaxed text-text-muted">{d}</p>
              </div>
            ))}
          </div>
        </section>
      </div>

      <div className="border-t border-border bg-fuchsia-500/5 px-6 py-10 sm:px-10">
        <SectionHeading icon={ArrowLeftRight} color="fuchsia">
          BFS vs DFS: Same Graph, Same Start, Different Order
        </SectionHeading>
        <p className="mb-5 text-sm leading-relaxed text-text-muted">
          This is the single most important thing to understand about these two algorithms: given the IDENTICAL
          graph and the IDENTICAL starting node, they can visit nodes in completely different sequences, because
          the underlying structure (queue vs stack) controls which "frontier" node gets explored next.
        </p>
        <div className="grid gap-6 sm:grid-cols-2">
          <div className="rounded-lg border border-sky-500/20 bg-bg p-4">
            <p className="mb-2 text-center text-sm font-semibold text-sky-300">BFS from A (queue, level by level)</p>
            <GraphDiagram order={bfsOrder} />
            <p className="mt-2 text-center font-mono text-sm font-semibold text-text">A, B, C, D, E, F</p>
          </div>
          <div className="rounded-lg border border-fuchsia-500/20 bg-bg p-4">
            <p className="mb-2 text-center text-sm font-semibold text-fuchsia-300">DFS from A (stack, dive then backtrack)</p>
            <GraphDiagram order={dfsOrder} />
            <p className="mt-2 text-center font-mono text-sm font-semibold text-text">A, C, E, F, D, B</p>
          </div>
        </div>
      </div>

      <div className="border-t border-border px-6 py-10 sm:px-10">
        <SectionHeading icon={ListOrdered} color="fuchsia">
          Worked Example: DFS from A, Step by Step
        </SectionHeading>
        <div className="grid gap-2">
          {dfsSteps.map((s, i) => (
            <div key={i} className="flex gap-3 rounded-lg border border-border-soft bg-surface-2/40 p-3">
              <span className="shrink-0 font-mono text-xs font-bold text-fuchsia-400">{i + 1}.</span>
              <p className="text-xs leading-relaxed text-text-muted">{s}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="border-t border-border px-6 py-10 sm:px-10">
        <SectionHeading icon={Gauge} color="amber">
          Complexity
        </SectionHeading>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-lg border border-amber-500/20 bg-amber-500/5 p-4">
            <p className="mb-1 text-sm font-semibold text-text">Time: O(V + E)</p>
            <p className="text-xs leading-relaxed text-text-muted">
              Identical reasoning to BFS: every vertex is visited exactly once, O(V), and every edge is inspected a
              constant number of times while scanning for the next unvisited neighbor, O(E). The two algorithms do
              the same total amount of work, just in a different ORDER.
            </p>
          </div>
          <div className="rounded-lg border border-amber-500/20 bg-amber-500/5 p-4">
            <p className="mb-1 text-sm font-semibold text-text">Space: O(V)</p>
            <p className="text-xs leading-relaxed text-text-muted">
              The visited set is O(V). The recursion/stack depth is bounded by the longest path explored before a
              backtrack, which in the worst case (a long, skinny graph with no branching) can reach O(V), unlike
              BFS's queue, which is bounded by the widest LEVEL rather than the longest PATH.
            </p>
          </div>
        </div>
      </div>

      <div className="border-t border-border bg-emerald-500/5 px-6 py-10 sm:px-10">
        <SectionHeading icon={Boxes} color="emerald">
          Applications
        </SectionHeading>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {[
            ["Cycle Detection", "Tracking which nodes are on the CURRENT recursion path reveals a cycle the moment DFS reaches a node already on that path."],
            ["Topological Sort", "Recording each node's DFS finishing order (then reversing it) produces a valid dependency ordering, see the dedicated card."],
            ["Connected Components", "Same idea as BFS: run DFS from every unvisited node, each run covers one whole component."],
            ["Maze / Puzzle Solving", "Backtracking search IS DFS: commit to a path, and pop back to the last decision point the moment it's a dead end."],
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
          Uses an adjacency matrix for the example graph (A=0 ... F=5), recursing into every unvisited neighbor,
          starting from A.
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
          DFS's finishing order is exactly the key idea behind Topological Sort, and a real interactive graph
          algorithm (Minimum Spanning Tree) is already built on this same architecture.
        </p>
        <div className="flex flex-wrap gap-3">
          <LinkButton href="/user/visualizer/data-structures/graph/topological-sort" variant="primary">
            See Topological Sort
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
        <QuizPanel questions={dfsQuiz} language="c" />
      </div>
    </div>
  );
}
