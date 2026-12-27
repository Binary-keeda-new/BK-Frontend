"use client";

import { Waypoints, Layers, ListOrdered, Gauge, Boxes, HelpCircle, Workflow, Code2 } from "lucide-react";
import { LinkButton } from "@/features/visualizer/components/ui/Button";
import { QuizPanel } from "@/features/visualizer/components/workspace/QuizPanel";
import { CodeBlock } from "@/features/visualizer/components/workspace/CodeBlock";
import { bfsQuiz } from "@/features/visualizer/content/data-structures/graph/blog";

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

int main() {
    bool visited[V] = {false};
    int queue[V], front = 0, rear = 0;

    int start = 0;  // A
    queue[rear++] = start;
    visited[start] = true;

    while (front < rear) {
        int curr = queue[front++];
        printf("%d ", curr);
        for (int v = 0; v < V; v++) {
            if (adj[curr][v] && !visited[v]) {
                visited[v] = true;
                queue[rear++] = v;
            }
        }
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

function SectionHeading({ icon: Icon, color, children }: { icon: typeof Waypoints; color: Color; children: React.ReactNode }) {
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

function GraphDiagram({ order, highlightEdges }: { order?: Record<string, number>; highlightEdges?: Set<string> }) {
  const byId = Object.fromEntries(GRAPH_NODES.map((n) => [n.id, n]));
  return (
    <svg viewBox="0 0 460 300" className="w-full" style={{ maxWidth: 460 }}>
      {GRAPH_EDGES.map(([a, b]) => {
        const key = `${a}-${b}`;
        const isHi = highlightEdges?.has(key) || highlightEdges?.has(`${b}-${a}`);
        return (
          <line
            key={key}
            x1={byId[a].x}
            y1={byId[a].y}
            x2={byId[b].x}
            y2={byId[b].y}
            strokeWidth={isHi ? 3 : 1.5}
            className={isHi ? "stroke-accent" : "stroke-border-soft"}
          />
        );
      })}
      {GRAPH_NODES.map((n) => (
        <g key={n.id}>
          <circle cx={n.x} cy={n.y} r={20} className="fill-surface-2 stroke-sky-400" strokeWidth={2} />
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

const bfsOrder = { A: 1, B: 2, C: 3, D: 4, E: 5, F: 6 };

const traceRows: [string, string, string][] = [
  ["Enqueue A, mark A visited", "A", "-"],
  ["Dequeue A, visit A. Enqueue B, C (both unvisited neighbors), mark both visited", "B, C", "A"],
  ["Dequeue B, visit B. Neighbor D is unvisited, enqueue it, mark visited", "C, D", "A, B"],
  ["Dequeue C, visit C. Neighbor E is unvisited, enqueue it, mark visited", "D, E", "A, B, C"],
  ["Dequeue D, visit D. Neighbor F is unvisited, enqueue it, mark visited", "E, F", "A, B, C, D"],
  ["Dequeue E, visit E. All of E's neighbors already visited", "F", "A, B, C, D, E"],
  ["Dequeue F, visit F. All of F's neighbors already visited. Queue empty, done", "(empty)", "A, B, C, D, E, F"],
];

export function BfsBlog() {
  return (
    <div className="mb-12 overflow-hidden rounded-2xl border border-border bg-surface">
      <div className="border-b border-border bg-gradient-to-br from-accent-soft/40 via-transparent to-transparent px-6 py-8 sm:px-10">
        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-accent">Graphs, explained</p>
        <h1 className="text-2xl font-bold tracking-tight text-text sm:text-3xl">Breadth-First Search: explore level by level</h1>
        <p className="mt-3 text-sm leading-relaxed text-text-muted">
          A visual tour of BFS, the traversal that spreads outward from a source one full "ring" of neighbors at a
          time, using nothing but a queue, and why that gives it the shortest-path guarantee DFS doesn't have.
        </p>
      </div>

      <div className="grid gap-10 p-6 sm:p-10 lg:grid-cols-2">
        <section>
          <SectionHeading icon={Waypoints} color="accent">
            What is BFS?
          </SectionHeading>
          <p className="mb-4 text-sm leading-relaxed text-text-muted">
            BFS visits a graph <strong className="text-text">level by level</strong>: the source first, then every
            neighbor of the source, then every neighbor-of-a-neighbor not already seen, and so on. The mechanism
            behind this is a plain <strong className="text-text">queue</strong> (FIFO), the exact same structure
            Level Order Traversal uses on a tree, a tree is just a graph with no cycles.
          </p>
          <div className="rounded-lg border border-dashed border-border-soft bg-bg p-4">
            <GraphDiagram order={bfsOrder} />
          </div>
          <p className="mt-2 text-center text-[11px] text-text-dim">BFS from A: visit order shown as orange badges</p>
        </section>

        <section>
          <SectionHeading icon={Layers} color="sky">
            The Algorithm
          </SectionHeading>
          <div className="grid gap-2">
            {[
              ["1. Enqueue the source", "Mark it visited immediately, before it's even dequeued."],
              ["2. Loop while the queue isn't empty", "Dequeue the front node, this is the node being 'visited' now."],
              ["3. Enqueue every UNVISITED neighbor", "Mark each one visited the moment it's enqueued, not when it's later dequeued."],
              ["4. Repeat", "Until the queue empties, every reachable node has then been visited exactly once."],
            ].map(([t, d]) => (
              <div key={t} className="rounded-lg border border-sky-500/20 bg-sky-500/5 p-3">
                <p className="font-mono text-sm font-semibold text-sky-300">{t}</p>
                <p className="mt-0.5 text-xs leading-relaxed text-text-muted">{d}</p>
              </div>
            ))}
          </div>
          <p className="mt-3 rounded-lg border border-amber-500/20 bg-amber-500/5 p-3 text-xs leading-relaxed text-text-muted">
            <strong className="text-text">Why mark on enqueue, not dequeue?</strong> A node can be a neighbor of TWO
            different nodes in the current frontier. If marking waited until dequeue, both could enqueue it before
            either dequeues, adding it to the queue twice and wasting work.
          </p>
        </section>
      </div>

      <div className="border-t border-border px-6 py-10 sm:px-10">
        <SectionHeading icon={ListOrdered} color="fuchsia">
          Worked Example: BFS from A
        </SectionHeading>
        <p className="mb-4 text-sm leading-relaxed text-text-muted">
          Graph: edges A-B, A-C, B-C, B-D, C-D, C-E, D-E, D-F, E-F. Starting from A, here's the queue's contents at
          every step:
        </p>
        <div className="overflow-x-auto rounded-lg border border-border-soft">
          <table className="w-full min-w-[520px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-border-soft bg-surface-2/60">
                <th className="px-4 py-2.5 font-semibold text-text">Step</th>
                <th className="px-4 py-2.5 font-semibold text-text">Queue after</th>
                <th className="px-4 py-2.5 font-semibold text-text">Visited so far</th>
              </tr>
            </thead>
            <tbody>
              {traceRows.map((row, i) => (
                <tr key={i} className="border-b border-border-soft last:border-0">
                  <td className="px-4 py-2.5 text-text-muted">{row[0]}</td>
                  <td className="px-4 py-2.5 font-mono text-xs text-text">[{row[1]}]</td>
                  <td className="px-4 py-2.5 font-mono text-xs text-emerald-300">{row[2] === "-" ? "-" : `[${row[2]}]`}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-center text-sm font-semibold text-text">Final visit order: A, B, C, D, E, F</p>
      </div>

      <div className="border-t border-border px-6 py-10 sm:px-10">
        <SectionHeading icon={Gauge} color="amber">
          Complexity
        </SectionHeading>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-lg border border-amber-500/20 bg-amber-500/5 p-4">
            <p className="mb-1 text-sm font-semibold text-text">Time: O(V + E)</p>
            <p className="text-xs leading-relaxed text-text-muted">
              Every vertex is enqueued and dequeued exactly once, O(V) total queue operations. While a vertex is
              dequeued, its full adjacency list is scanned once to find unvisited neighbors; summed over every
              vertex, each edge is examined a constant number of times (twice total for an undirected graph, once
              per endpoint), O(E). Total: O(V) + O(E) = O(V + E).
            </p>
          </div>
          <div className="rounded-lg border border-amber-500/20 bg-amber-500/5 p-4">
            <p className="mb-1 text-sm font-semibold text-text">Space: O(V)</p>
            <p className="text-xs leading-relaxed text-text-muted">
              The visited set needs one entry per vertex, O(V). The queue, at any instant, holds at most the nodes
              of the widest "frontier" level being processed, which in the worst case (a very wide, shallow graph)
              is itself O(V). Neither grows with the number of edges.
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
            ["Shortest Path (unweighted)", "The first time BFS reaches a node is guaranteed to be via the fewest possible edges, no shorter route could exist by then."],
            ["Connected Components", "Running BFS from every unvisited node and counting how many runs it takes reveals how many separate components the graph has."],
            ["Web Crawlers", "Following links level by level from a seed page, pages 1 click away before pages 2 clicks away."],
            ["Degrees of Separation", "Social networks compute 'how many connections apart are these two people' with exactly this level-by-level spread."],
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
          Uses an adjacency matrix for the example graph (A=0 ... F=5) and an array-backed queue, starting from A.
        </p>
        <div className="overflow-hidden rounded-lg border border-border-soft">
          <CodeBlock code={C_CODE} language="c" />
        </div>
      </div>

      <div className="border-t border-border bg-sky-500/5 px-6 py-8 sm:px-10">
        <SectionHeading icon={Workflow} color="sky">
          See It In Contrast
        </SectionHeading>
        <p className="mb-5 text-sm leading-relaxed text-text-muted">
          DFS runs on the exact same graph but visits nodes in a completely different order, see the Depth-First
          Search card for the side-by-side comparison. Or jump straight to a real interactive algorithm built on
          this same architecture: Minimum Spanning Tree.
        </p>
        <div className="flex flex-wrap gap-3">
          <LinkButton href="/user/visualizer/data-structures/graph/dfs" variant="primary">
            Compare with DFS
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
        <QuizPanel questions={bfsQuiz} language="c" />
      </div>
    </div>
  );
}
