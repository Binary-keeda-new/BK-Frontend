"use client";

import { Grid3x3, Scale, HelpCircle, Workflow, Code2 } from "lucide-react";
import { LinkButton } from "@/features/visualizer/components/ui/Button";
import { QuizPanel } from "@/features/visualizer/components/workspace/QuizPanel";
import { CodeBlock } from "@/features/visualizer/components/workspace/CodeBlock";
import { adjacencyMatrixQuiz } from "@/features/visualizer/content/data-structures/graph/blog";

const C_CODE = `#include <stdio.h>

#define V 5  // A=0, B=1, C=2, D=3, E=4

int main() {
    int matrix[V][V] = {0};

    int edges[5][2] = {{0,1}, {0,2}, {1,3}, {2,3}, {3,4}};
    for (int i = 0; i < 5; i++) {
        int u = edges[i][0], v = edges[i][1];
        matrix[u][v] = 1;
        matrix[v][u] = 1;  // undirected: mark both directions
    }

    for (int i = 0; i < V; i++) {
        for (int j = 0; j < V; j++) {
            printf("%d ", matrix[i][j]);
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

function SectionHeading({ icon: Icon, color, children }: { icon: typeof Grid3x3; color: Color; children: React.ReactNode }) {
  return (
    <div className="mb-4 flex items-center gap-3">
      <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${colorClasses[color]}`}>
        <Icon size={19} />
      </div>
      <h2 className="text-xl font-bold text-text">{children}</h2>
    </div>
  );
}

/* Shared 5-node example graph, undirected: A-B, A-C, B-D, C-D, D-E */
const VERTICES = ["A", "B", "C", "D", "E"];
const EDGES: [string, string][] = [
  ["A", "B"],
  ["A", "C"],
  ["B", "D"],
  ["C", "D"],
  ["D", "E"],
];

function hasEdge(a: string, b: string) {
  return EDGES.some(([x, y]) => (x === a && y === b) || (x === b && y === a));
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
          <circle cx={pos[v].x} cy={pos[v].y} r={18} fill="currentColor" className="text-surface-2" stroke="#e8603c" strokeWidth={2} />
          <text x={pos[v].x} y={pos[v].y + 4} textAnchor="middle" className="fill-text font-mono text-[13px] font-semibold">
            {v}
          </text>
        </g>
      ))}
    </svg>
  );
}

function MatrixGrid() {
  return (
    <div className="overflow-x-auto">
      <table className="border-collapse text-center font-mono text-xs">
        <thead>
          <tr>
            <th className="w-9 p-1"></th>
            {VERTICES.map((v) => (
              <th key={v} className="w-9 p-1 text-text-dim">
                {v}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {VERTICES.map((row) => (
            <tr key={row}>
              <th className="w-9 p-1 text-text-dim">{row}</th>
              {VERTICES.map((col) => {
                const edge = row !== col && hasEdge(row, col);
                const diag = row === col;
                return (
                  <td
                    key={col}
                    className={
                      "h-9 w-9 rounded border " +
                      (diag
                        ? "border-border-soft bg-surface-2/60 text-text-dim"
                        : edge
                          ? "border-emerald-500/40 bg-emerald-500/10 font-bold text-emerald-300"
                          : "border-border-soft/60 bg-bg text-text-dim")
                    }
                  >
                    {diag ? "-" : edge ? "1" : "0"}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function AdjacencyMatrixBlog() {
  return (
    <div className="mb-12 overflow-hidden rounded-2xl border border-border bg-surface">
      <div className="border-b border-border bg-gradient-to-br from-accent-soft/40 via-transparent to-transparent px-6 py-8 sm:px-10">
        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-accent">Graph representations</p>
        <h1 className="text-2xl font-bold tracking-tight text-text sm:text-3xl">Adjacency Matrix: a direct lookup table for edges</h1>
        <p className="mt-3 text-sm leading-relaxed text-text-muted">
          A V x V grid where cell [i][j] answers "is i connected to j?" in a single read, at the cost of always
          paying for V^2 cells, whether the graph is dense or practically empty.
        </p>
      </div>

      <div className="grid gap-10 p-6 sm:p-10 lg:grid-cols-2">
        <section>
          <SectionHeading icon={Grid3x3} color="accent">
            The Example Graph
          </SectionHeading>
          <p className="mb-4 text-sm leading-relaxed text-text-muted">
            5 vertices (A-E), 5 undirected edges: A-B, A-C, B-D, C-D, D-E. This exact graph is reused on the
            Adjacency List card too, so you can compare both representations of the same data.
          </p>
          <div className="flex justify-center rounded-lg border border-dashed border-border-soft bg-bg p-4">
            <ExampleGraphDiagram />
          </div>
        </section>

        <section>
          <SectionHeading icon={Grid3x3} color="sky">
            Its Adjacency Matrix
          </SectionHeading>
          <p className="mb-4 text-sm leading-relaxed text-text-muted">
            Row i, column j is <span className="font-mono text-emerald-300">1</span> exactly when an edge connects
            i and j (the diagonal is left blank, a vertex isn't considered adjacent to itself here). Notice it's{" "}
            <strong className="text-text">symmetric</strong> across the diagonal, matrix[B][D] and matrix[D][B] are
            both 1, because this graph is undirected: the edge B-D works both ways.
          </p>
          <div className="flex justify-center rounded-lg border border-dashed border-border-soft bg-bg p-4">
            <MatrixGrid />
          </div>
        </section>
      </div>

      <div className="border-t border-border px-6 py-10 sm:px-10">
        <SectionHeading icon={Scale} color="fuchsia">
          Why O(V^2) Space, Regardless of How Many Edges Exist
        </SectionHeading>
        <p className="mb-4 text-sm leading-relaxed text-text-muted">
          The matrix's size is fixed the moment you know V, the number of vertices, it allocates one cell for every
          possible (ordered) pair of vertices: V x V = V^2 cells total. It does not matter whether the graph has 1
          edge or a million, the grid is the same size either way.
        </p>
        <div className="rounded-lg border border-fuchsia-500/20 bg-fuchsia-500/5 p-4">
          <p className="mb-1 text-sm font-semibold text-text">Concretely:</p>
          <p className="text-xs leading-relaxed text-text-muted">
            A graph with 1000 vertices but only 50 real edges still allocates 1000 x 1000 ={" "}
            <strong className="text-text">1,000,000 cells</strong>. Only 100 of those cells (50 edges, each marked
            in both directions since this is undirected) are ever a 1, the remaining 999,900 cells are wasted 0s.
            This is exactly why a matrix is a poor fit for a <strong className="text-text">sparse</strong> graph
            (few edges relative to vertices), which describes almost every real-world graph (road networks, social
            networks, the web).
          </p>
        </div>
      </div>

      <div className="border-t border-border bg-emerald-500/5 px-6 py-10 sm:px-10">
        <SectionHeading icon={Grid3x3} color="emerald">
          The Payoff: O(1) Edge Lookup
        </SectionHeading>
        <p className="text-sm leading-relaxed text-text-muted">
          In exchange for that fixed V^2 space, checking whether a SPECIFIC edge (u, v) exists is a single array
          read, <span className="font-mono text-text">matrix[u][v]</span>, O(1), regardless of how many vertices or
          edges the graph has. Compare this to an adjacency list, which has to scan through u's entire neighbor
          list to answer the same question, O(degree(u)), see the Adjacency List card for the full tradeoff.
        </p>
      </div>

      <div className="border-t border-border px-6 py-10 sm:px-10">
        <SectionHeading icon={Code2} color="violet">
          C Implementation
        </SectionHeading>
        <p className="mb-4 text-sm leading-relaxed text-text-muted">
          Builds the matrix for the exact example graph above (A=0 ... E=4), marking both directions for each
          undirected edge, then prints the full grid.
        </p>
        <div className="overflow-hidden rounded-lg border border-border-soft">
          <CodeBlock code={C_CODE} language="c" />
        </div>
      </div>

      <div className="border-t border-border bg-sky-500/5 px-6 py-8 sm:px-10">
        <SectionHeading icon={Workflow} color="sky">
          Keep Exploring
        </SectionHeading>
        <p className="mb-5 text-sm leading-relaxed text-text-muted">See the SAME graph represented the other way, and when that representation wins instead.</p>
        <div className="flex flex-wrap gap-3">
          <LinkButton href="/user/visualizer/data-structures/graph/adjacency-list" variant="primary">
            Adjacency List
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
        <QuizPanel questions={adjacencyMatrixQuiz} language="c" />
      </div>
    </div>
  );
}
