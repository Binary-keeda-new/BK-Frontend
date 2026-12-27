"use client";

import { ListTree, Scale, HelpCircle, Workflow, GitCompareArrows, Code2 } from "lucide-react";
import { LinkButton } from "@/features/visualizer/components/ui/Button";
import { QuizPanel } from "@/features/visualizer/components/workspace/QuizPanel";
import { CodeBlock } from "@/features/visualizer/components/workspace/CodeBlock";
import { adjacencyListQuiz } from "@/features/visualizer/content/data-structures/graph/blog";

const C_CODE = `#include <stdio.h>
#include <stdlib.h>

#define V 5  // A=0, B=1, C=2, D=3, E=4

typedef struct Node {
    int vertex;
    struct Node* next;
} Node;

Node* createNode(int v) {
    Node* n = (Node*)malloc(sizeof(Node));
    n->vertex = v;
    n->next = NULL;
    return n;
}

void addEdge(Node* adj[], int u, int v) {
    Node* n1 = createNode(v);
    n1->next = adj[u];
    adj[u] = n1;

    Node* n2 = createNode(u);
    n2->next = adj[v];
    adj[v] = n2;  // undirected: add the reverse entry too
}

int main() {
    Node* adj[V] = {NULL};

    addEdge(adj, 0, 1);
    addEdge(adj, 0, 2);
    addEdge(adj, 1, 3);
    addEdge(adj, 2, 3);
    addEdge(adj, 3, 4);

    for (int i = 0; i < V; i++) {
        printf("%d: ", i);
        Node* curr = adj[i];
        while (curr != NULL) {
            printf("%d ", curr->vertex);
            curr = curr->next;
        }
        printf("\\n");
    }
    return 0;
}`;

type Color = "accent" | "sky" | "fuchsia" | "emerald" | "amber" | "violet";

const colorClasses: Record<Color, string> = {
  accent: "bg-accent-soft text-accent",
  sky: "bg-sky-500/10 text-sky-400",
  fuchsia: "bg-fuchsia-500/10 text-fuchsia-400",
  emerald: "bg-emerald-500/10 text-emerald-400",
  amber: "bg-amber-500/10 text-amber-400",
  violet: "bg-violet-500/10 text-violet-400",
};

function SectionHeading({ icon: Icon, color, children }: { icon: typeof ListTree; color: Color; children: React.ReactNode }) {
  return (
    <div className="mb-4 flex items-center gap-3">
      <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${colorClasses[color]}`}>
        <Icon size={19} />
      </div>
      <h2 className="text-xl font-bold text-text">{children}</h2>
    </div>
  );
}

/* Same shared 5-node example graph as the Adjacency Matrix card: A-B, A-C, B-D, C-D, D-E */
const VERTICES = ["A", "B", "C", "D", "E"];
const EDGES: [string, string][] = [
  ["A", "B"],
  ["A", "C"],
  ["B", "D"],
  ["C", "D"],
  ["D", "E"],
];

function neighborsOf(v: string): string[] {
  const out: string[] = [];
  for (const [a, b] of EDGES) {
    if (a === v) out.push(b);
    if (b === v) out.push(a);
  }
  return out;
}

function ExampleGraphDiagram() {
  const pos: Record<string, { x: number; y: number }> = {
    A: { x: 150, y: 20 },
    B: { x: 60, y: 90 },
    C: { x: 240, y: 90 },
    D: { x: 150, y: 150 },
    E: { x: 150, y: 215 },
  };
  return (
    <svg viewBox="0 0 300 240" className="w-full" style={{ maxWidth: 260 }}>
      {EDGES.map(([a, b], i) => (
        <line key={i} x1={pos[a].x} y1={pos[a].y} x2={pos[b].x} y2={pos[b].y} className="stroke-border-soft" strokeWidth={2} />
      ))}
      {VERTICES.map((v) => (
        <g key={v}>
          <circle cx={pos[v].x} cy={pos[v].y} r={18} fill="currentColor" className="text-surface-2" stroke="#38bdf8" strokeWidth={2} />
          <text x={pos[v].x} y={pos[v].y + 4} textAnchor="middle" className="fill-text font-mono text-[13px] font-semibold">
            {v}
          </text>
        </g>
      ))}
    </svg>
  );
}

function AdjacencyListRows() {
  return (
    <div className="flex flex-col gap-2">
      {VERTICES.map((v) => {
        const neighbors = neighborsOf(v);
        return (
          <div key={v} className="flex items-center gap-2 rounded-lg border border-border-soft bg-bg px-3 py-2 font-mono text-xs">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border-2 border-sky-400 bg-surface-2 font-semibold text-text">{v}</span>
            <span className="text-text-dim">&rarr;</span>
            <div className="flex flex-wrap gap-1.5">
              {neighbors.map((n, i) => (
                <span key={i} className="rounded border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-emerald-300">
                  {n}
                </span>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function AdjacencyListBlog() {
  return (
    <div className="mb-12 overflow-hidden rounded-2xl border border-border bg-surface">
      <div className="border-b border-border bg-gradient-to-br from-accent-soft/40 via-transparent to-transparent px-6 py-8 sm:px-10">
        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-accent">Graph representations</p>
        <h1 className="text-2xl font-bold tracking-tight text-text sm:text-3xl">Adjacency List: only store the neighbors that actually exist</h1>
        <p className="mt-3 text-sm leading-relaxed text-text-muted">
          One short list per vertex, holding only its real neighbors, no wasted space for pairs that aren't
          connected. The standard choice for the sparse graphs most real systems actually have.
        </p>
      </div>

      <div className="grid gap-10 p-6 sm:p-10 lg:grid-cols-2">
        <section>
          <SectionHeading icon={ListTree} color="accent">
            The Example Graph
          </SectionHeading>
          <p className="mb-4 text-sm leading-relaxed text-text-muted">
            The exact same graph as the Adjacency Matrix card: 5 vertices (A-E), 5 undirected edges: A-B, A-C, B-D,
            C-D, D-E.
          </p>
          <div className="flex justify-center rounded-lg border border-dashed border-border-soft bg-bg p-4">
            <ExampleGraphDiagram />
          </div>
        </section>

        <section>
          <SectionHeading icon={ListTree} color="sky">
            Its Adjacency List
          </SectionHeading>
          <p className="mb-4 text-sm leading-relaxed text-text-muted">
            Each vertex points directly at its own short list of neighbors (shown here as{" "}
            <span className="font-mono text-text">A: [B, C]</span>, read "A connects to B and C"). For a weighted
            graph, each entry would also carry the edge's weight alongside the neighbor.
          </p>
          <div className="rounded-lg border border-dashed border-border-soft bg-bg p-4">
            <AdjacencyListRows />
          </div>
        </section>
      </div>

      <div className="border-t border-border px-6 py-10 sm:px-10">
        <SectionHeading icon={Scale} color="fuchsia">
          Why O(V + E) Space
        </SectionHeading>
        <p className="mb-4 text-sm leading-relaxed text-text-muted">
          There are two parts to the space cost: an array/map of V list-heads, one per vertex (O(V)), plus the
          actual list entries themselves.
        </p>
        <div className="rounded-lg border border-fuchsia-500/20 bg-fuchsia-500/5 p-4">
          <p className="mb-1 text-sm font-semibold text-text">The proof:</p>
          <p className="text-xs leading-relaxed text-text-muted">
            Every edge contributes exactly 1 list entry if the graph is directed (just at its source vertex), or 2
            entries if undirected (one at each endpoint, since B-D means B lists D AND D lists B). Either way, the
            total number of list entries is proportional to E, not V^2. Summed up: O(V) for the list-heads + O(E)
            for the entries = O(V + E). For the 1000-vertex, 50-edge example from the Adjacency Matrix card, that's
            roughly 1000 + 100 = 1100 units of space here, versus 1,000,000 for a matrix.
          </p>
        </div>
      </div>

      <div className="border-t border-border bg-amber-500/5 px-6 py-10 sm:px-10">
        <SectionHeading icon={GitCompareArrows} color="amber">
          The Tradeoff: Checking One Specific Edge Costs More
        </SectionHeading>
        <p className="text-sm leading-relaxed text-text-muted">
          Asking "does the edge (u, v) exist?" means scanning through u's entire neighbor list looking for v,{" "}
          <strong className="text-text">O(degree(u))</strong>, not the O(1) a matrix gives you directly. For most
          graph algorithms this barely matters, BFS, DFS, and Dijkstra only ever need to iterate "give me all of
          u's neighbors," which an adjacency list does natively and efficiently, they rarely ask "is this ONE
          specific edge present?"
        </p>
      </div>

      <div className="border-t border-border bg-emerald-500/5 px-6 py-10 sm:px-10">
        <SectionHeading icon={Scale} color="emerald">
          When to Use Which
        </SectionHeading>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-lg border border-emerald-500/20 bg-bg p-4">
            <p className="mb-1 text-sm font-semibold text-emerald-300">Adjacency List</p>
            <p className="text-xs leading-relaxed text-text-muted">
              Sparse graphs (most real ones: road networks, social networks, the web), or any algorithm that mostly
              needs "give me u's neighbors" (BFS, DFS, Dijkstra, Kruskal's/Prim's).
            </p>
          </div>
          <div className="rounded-lg border border-emerald-500/20 bg-bg p-4">
            <p className="mb-1 text-sm font-semibold text-emerald-300">Adjacency Matrix</p>
            <p className="text-xs leading-relaxed text-text-muted">
              Small or dense graphs, or algorithms needing frequent O(1) "does this specific edge exist" checks
              (e.g. Floyd-Warshall's all-pairs shortest paths).
            </p>
          </div>
        </div>
      </div>

      <div className="border-t border-border px-6 py-10 sm:px-10">
        <SectionHeading icon={Code2} color="violet">
          C Implementation
        </SectionHeading>
        <p className="mb-4 text-sm leading-relaxed text-text-muted">
          Builds the same example graph (A=0 ... E=4) as an array of linked lists, adding each undirected edge as a
          node in BOTH endpoints' lists, then prints every vertex's neighbor list.
        </p>
        <div className="overflow-hidden rounded-lg border border-border-soft">
          <CodeBlock code={C_CODE} language="c" />
        </div>
      </div>

      <div className="border-t border-border bg-sky-500/5 px-6 py-8 sm:px-10">
        <SectionHeading icon={Workflow} color="sky">
          Keep Exploring
        </SectionHeading>
        <p className="mb-5 text-sm leading-relaxed text-text-muted">See the SAME graph represented as a matrix instead.</p>
        <div className="flex flex-wrap gap-3">
          <LinkButton href="/user/visualizer/data-structures/graph/adjacency-matrix" variant="primary">
            Adjacency Matrix
          </LinkButton>
          <LinkButton href="/user/visualizer/data-structures/graph/concepts" variant="secondary">
            Back to Graph Concepts
          </LinkButton>
        </div>
      </div>

      <div className="border-t border-border px-6 py-10 sm:px-10">
        <SectionHeading icon={HelpCircle} color="accent">
          Test Your Understanding
        </SectionHeading>
        <p className="mb-6 text-sm leading-relaxed text-text-muted">5 questions covering everything above.</p>
        <QuizPanel questions={adjacencyListQuiz} language="c" />
      </div>
    </div>
  );
}
