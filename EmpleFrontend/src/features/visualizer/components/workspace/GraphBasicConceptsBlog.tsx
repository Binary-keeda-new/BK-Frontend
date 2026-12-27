"use client";

import { Share2, GitCompareArrows, Scale3D, Link2, Boxes, HelpCircle, Workflow, Code2 } from "lucide-react";
import { LinkButton } from "@/features/visualizer/components/ui/Button";
import { QuizPanel } from "@/features/visualizer/components/workspace/QuizPanel";
import { CodeBlock } from "@/features/visualizer/components/workspace/CodeBlock";
import { graphConceptsQuiz } from "@/features/visualizer/content/data-structures/graph/blog";

const C_CODE = `#include <stdio.h>
#include <stdbool.h>

#define V 5  // A=0, B=1, C=2, D=3, E=4

// A graph is just vertices + edges. Here, edges as an adjacency list preview
// (see the dedicated Adjacency List / Adjacency Matrix cards for the full picture):
int adj[V][V] = {
    {0,1,1,0,0},
    {1,0,0,1,0},
    {1,0,0,1,0},
    {0,1,1,0,1},
    {0,0,0,1,0}
};

int main() {
    for (int u = 0; u < V; u++) {
        printf("%d:", u);
        for (int v = 0; v < V; v++) {
            if (adj[u][v]) printf(" %d", v);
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

const strokeHex: Record<Color, string> = {
  accent: "#e8603c",
  sky: "#38bdf8",
  fuchsia: "#e879f9",
  emerald: "#34d399",
  amber: "#fbbf24",
  violet: "#a78bfa",
};

function SectionHeading({ icon: Icon, color, children }: { icon: typeof Share2; color: Color; children: React.ReactNode }) {
  return (
    <div className="mb-4 flex items-center gap-3">
      <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${colorClasses[color]}`}>
        <Icon size={19} />
      </div>
      <h2 className="text-xl font-bold text-text">{children}</h2>
    </div>
  );
}

interface Pt {
  x: number;
  y: number;
  label: string;
}

function NodeCircle({ p, color }: { p: Pt; color: Color }) {
  return (
    <g>
      <circle cx={p.x} cy={p.y} r={18} fill="currentColor" className="text-surface-2" stroke={strokeHex[color]} strokeWidth={2} />
      <text x={p.x} y={p.y + 4} textAnchor="middle" className="fill-text font-mono text-[12px] font-semibold">
        {p.label}
      </text>
    </g>
  );
}

/** Shortens a line's endpoint back by `r` px along its direction, so an arrowhead marker lands outside the target circle instead of being hidden behind it. */
function trimEnd(p1: Pt, p2: Pt, r: number) {
  const dx = p2.x - p1.x;
  const dy = p2.y - p1.y;
  const len = Math.sqrt(dx * dx + dy * dy) || 1;
  return { x: p2.x - (dx / len) * r, y: p2.y - (dy / len) * r };
}

function DirectedVsUndirectedDiagram() {
  const dA = { x: 30, y: 30, label: "A" };
  const dB = { x: 120, y: 30, label: "B" };
  const dC = { x: 75, y: 100, label: "C" };
  const uA = { x: 230, y: 30, label: "A" };
  const uB = { x: 320, y: 30, label: "B" };
  const uC = { x: 275, y: 100, label: "C" };
  const r = 22;
  const abEnd = trimEnd(dA, dB, r);
  const bcEnd = trimEnd(dB, dC, r);
  const caEnd = trimEnd(dC, dA, r);
  return (
    <svg viewBox="0 0 360 155" className="w-full" style={{ maxWidth: 420 }}>
      <defs>
        <marker id="gc-arrow" viewBox="0 0 10 10" refX={9} refY={5} markerWidth={7} markerHeight={7} orient="auto-start-reverse">
          <path d="M0,0 L10,5 L0,10 z" className="fill-accent" />
        </marker>
      </defs>
      <line x1={dA.x} y1={dA.y} x2={abEnd.x} y2={abEnd.y} className="stroke-accent" strokeWidth={2} markerEnd="url(#gc-arrow)" />
      <line x1={dB.x} y1={dB.y} x2={bcEnd.x} y2={bcEnd.y} className="stroke-accent" strokeWidth={2} markerEnd="url(#gc-arrow)" />
      <line x1={dC.x} y1={dC.y} x2={caEnd.x} y2={caEnd.y} className="stroke-accent" strokeWidth={2} markerEnd="url(#gc-arrow)" />
      <NodeCircle p={dA} color="accent" />
      <NodeCircle p={dB} color="accent" />
      <NodeCircle p={dC} color="accent" />
      <text x={75} y={148} textAnchor="middle" className="fill-text-dim font-mono text-[11px]">
        directed
      </text>

      <line x1={uA.x} y1={uA.y} x2={uB.x} y2={uB.y} className="stroke-sky-400" strokeWidth={2} />
      <line x1={uB.x} y1={uB.y} x2={uC.x} y2={uC.y} className="stroke-sky-400" strokeWidth={2} />
      <line x1={uC.x} y1={uC.y} x2={uA.x} y2={uA.y} className="stroke-sky-400" strokeWidth={2} />
      <NodeCircle p={uA} color="sky" />
      <NodeCircle p={uB} color="sky" />
      <NodeCircle p={uC} color="sky" />
      <text x={275} y={148} textAnchor="middle" className="fill-text-dim font-mono text-[11px]">
        undirected
      </text>
    </svg>
  );
}

function WeightedVsUnweightedDiagram() {
  const uA = { x: 30, y: 55, label: "A" };
  const uB = { x: 130, y: 55, label: "B" };
  const wA = { x: 230, y: 55, label: "A" };
  const wB = { x: 330, y: 55, label: "B" };
  return (
    <svg viewBox="0 0 360 125" className="w-full" style={{ maxWidth: 420 }}>
      <line x1={uA.x} y1={uA.y} x2={uB.x} y2={uB.y} className="stroke-sky-400" strokeWidth={2} />
      <NodeCircle p={uA} color="sky" />
      <NodeCircle p={uB} color="sky" />
      <text x={80} y={113} textAnchor="middle" className="fill-text-dim font-mono text-[11px]">
        unweighted
      </text>

      <line x1={wA.x} y1={wA.y} x2={wB.x} y2={wB.y} className="stroke-fuchsia-400" strokeWidth={2} />
      <rect x={(wA.x + wB.x) / 2 - 12} y={wA.y - 20} width={24} height={18} rx={5} className="fill-bg stroke-fuchsia-400" strokeWidth={1.5} />
      <text x={(wA.x + wB.x) / 2} y={wA.y - 7} textAnchor="middle" className="fill-fuchsia-300 font-mono text-[11px] font-bold">
        12
      </text>
      <NodeCircle p={wA} color="fuchsia" />
      <NodeCircle p={wB} color="fuchsia" />
      <text x={280} y={113} textAnchor="middle" className="fill-text-dim font-mono text-[11px]">
        weighted
      </text>
    </svg>
  );
}

function ConnectedVsDisconnectedDiagram() {
  const a1 = { x: 30, y: 30, label: "A" };
  const a2 = { x: 110, y: 30, label: "B" };
  const a3 = { x: 30, y: 95, label: "C" };
  const a4 = { x: 110, y: 95, label: "D" };

  const b1 = { x: 240, y: 30, label: "E" };
  const b2 = { x: 320, y: 30, label: "F" };
  const b3 = { x: 240, y: 95, label: "G" };
  const b4 = { x: 320, y: 95, label: "H" };

  return (
    <svg viewBox="0 0 360 130" className="w-full" style={{ maxWidth: 420 }}>
      <line x1={a1.x} y1={a1.y} x2={a2.x} y2={a2.y} className="stroke-emerald-400" strokeWidth={2} />
      <line x1={a1.x} y1={a1.y} x2={a3.x} y2={a3.y} className="stroke-emerald-400" strokeWidth={2} />
      <line x1={a3.x} y1={a3.y} x2={a4.x} y2={a4.y} className="stroke-emerald-400" strokeWidth={2} />
      <line x1={a2.x} y1={a2.y} x2={a4.x} y2={a4.y} className="stroke-emerald-400" strokeWidth={2} />
      <NodeCircle p={a1} color="emerald" />
      <NodeCircle p={a2} color="emerald" />
      <NodeCircle p={a3} color="emerald" />
      <NodeCircle p={a4} color="emerald" />
      <text x={70} y={125} textAnchor="middle" className="fill-text-dim font-mono text-[11px]">
        connected
      </text>

      <line x1={b1.x} y1={b1.y} x2={b2.x} y2={b2.y} className="stroke-rose-400" strokeWidth={2} />
      <NodeCircle p={b1} color="amber" />
      <NodeCircle p={b2} color="amber" />
      <NodeCircle p={b3} color="amber" />
      <NodeCircle p={b4} color="amber" />
      <text x={280} y={125} textAnchor="middle" className="fill-text-dim font-mono text-[11px]">
        disconnected (2 components)
      </text>
    </svg>
  );
}

export function GraphBasicConceptsBlog() {
  return (
    <div className="mb-12 overflow-hidden rounded-2xl border border-border bg-surface">
      <div className="border-b border-border bg-gradient-to-br from-accent-soft/40 via-transparent to-transparent px-6 py-8 sm:px-10">
        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-accent">Graphs, explained</p>
        <h1 className="text-2xl font-bold tracking-tight text-text sm:text-3xl">
          The most general shape: anything can connect to anything
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-text-muted">
          A visual tour of what a graph is, the vocabulary used to describe one (directed, weighted, degree,
          connectivity), how it's represented in memory, and where graphs show up everywhere from road maps to the
          web itself.
        </p>
      </div>

      <div className="grid gap-10 p-6 sm:p-10 lg:grid-cols-2">
        <section>
          <SectionHeading icon={Share2} color="accent">
            What is a Graph?
          </SectionHeading>
          <p className="mb-4 text-sm leading-relaxed text-text-muted text-justify">
            A <strong className="text-text">graph</strong> is a set of <strong className="text-text">vertices</strong>{" "}
            (also called nodes) connected by <strong className="text-text">edges</strong>. That's it, no other
            rules. A graph can have cycles, multiple paths between two vertices, or even vertices that aren't
            connected to anything at all.
          </p>
          <p className="text-sm leading-relaxed text-text-muted text-justify">
            A <strong className="text-text">tree</strong> (covered in the Tree section) is actually a special,
            heavily-restricted kind of graph: one that must be connected, must have no cycles, and must have exactly
            one path between any two nodes. A general graph has none of those guarantees, which is exactly what
            makes graphs flexible enough to model almost anything.
          </p>
        </section>

        <section>
          <SectionHeading icon={GitCompareArrows} color="sky">
            Directed vs Undirected
          </SectionHeading>
          <p className="mb-4 text-sm leading-relaxed text-text-muted text-justify">
            A <strong className="text-text">directed</strong> edge only goes one way, think a one-way street: A
            -&gt; B doesn't mean you can get from B back to A along that edge. An{" "}
            <strong className="text-text">undirected</strong> edge works both ways, a two-way street.
          </p>
          <div className="rounded-lg border border-dashed border-border-soft bg-bg p-4">
            <DirectedVsUndirectedDiagram />
          </div>
        </section>
      </div>

      <div className="border-t border-border px-6 py-10 sm:px-10">
        <div className="grid gap-10 lg:grid-cols-2">
          <section>
            <SectionHeading icon={Scale3D} color="fuchsia">
              Weighted vs Unweighted
            </SectionHeading>
            <p className="mb-4 text-sm leading-relaxed text-text-muted text-justify">
              An <strong className="text-text">unweighted</strong> edge is a plain yes/no connection. A{" "}
              <strong className="text-text">weighted</strong> edge also carries a number, a distance, a cost, a
              travel time, whatever the graph is modeling. A road map is weighted (distance in km); a simple "who
              follows whom" social graph is usually unweighted. The Minimum Spanning Tree topic (in the Tree
              section) works on a weighted graph, where the goal is to minimize total edge weight.
            </p>
            <div className="rounded-lg border border-dashed border-border-soft bg-bg p-4">
              <WeightedVsUnweightedDiagram />
            </div>
          </section>

          <section>
            <SectionHeading icon={GitCompareArrows} color="emerald">
              Degree, Connected, and Disconnected
            </SectionHeading>
            <p className="mb-4 text-sm leading-relaxed text-text-muted text-justify">
              A vertex's <strong className="text-text">degree</strong> is how many edges touch it (in a directed
              graph, this splits into in-degree and out-degree). A graph is{" "}
              <strong className="text-text">connected</strong> if every vertex can reach every other vertex by
              following edges; otherwise it splits into separate{" "}
              <strong className="text-text">components</strong>.
            </p>
            <div className="rounded-lg border border-dashed border-border-soft bg-bg p-4">
              <ConnectedVsDisconnectedDiagram />
            </div>
          </section>
        </div>
      </div>

      <div className="border-t border-border bg-violet-500/5 px-6 py-10 sm:px-10">
        <SectionHeading icon={Link2} color="violet">
          Two Ways to Represent a Graph
        </SectionHeading>
        <p className="mb-5 text-sm leading-relaxed text-text-muted text-justify">
          A graph has to be stored in memory somehow, and there are two standard ways to do it, each with a very
          different space/speed tradeoff. Both dedicated cards below work through the SAME example graph so you can
          compare them side by side.
        </p>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-lg border border-violet-500/20 bg-bg p-4">
            <p className="mb-1 text-sm font-semibold text-violet-300">Adjacency Matrix</p>
            <p className="mb-3 text-xs leading-relaxed text-text-muted text-justify">
              A V x V grid, cell [i][j] says whether (or how heavily) i connects to j. O(1) edge lookup, but always
              O(V^2) space, no matter how few edges really exist.
            </p>
            <div className="flex justify-center">
              <table className="border-collapse text-center font-mono text-[11px]">
                <thead>
                  <tr>
                    <th className="w-7 p-0.5"></th>
                    {["A", "B", "C"].map((v) => (
                      <th key={v} className="w-7 p-0.5 text-text-dim">
                        {v}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {(
                    [
                      ["A", [0, 1, 0]],
                      ["B", [1, 0, 1]],
                      ["C", [0, 1, 0]],
                    ] as [string, number[]][]
                  ).map(([row, cells]) => (
                    <tr key={row}>
                      <th className="w-7 p-0.5 text-text-dim">{row}</th>
                      {cells.map((c, i) => (
                        <td
                          key={i}
                          className={"h-7 w-7 rounded border " + (c ? "border-violet-500/40 bg-violet-500/10 font-bold text-violet-300" : "border-border-soft/60 text-text-dim")}
                        >
                          {c}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          <div className="rounded-lg border border-violet-500/20 bg-bg p-4">
            <p className="mb-1 text-sm font-semibold text-violet-300">Adjacency List</p>
            <p className="mb-3 text-xs leading-relaxed text-text-muted text-justify">
              Each vertex keeps a short list of its actual neighbors. O(V+E) space, the natural fit for the sparse
              graphs most real systems actually have.
            </p>
            <div className="space-y-1.5 rounded-md bg-surface-2/40 p-3 font-mono text-[11px]">
              <p>
                <span className="font-bold text-violet-300">A</span>
                <span className="text-text-dim">: </span>
                <span className="text-text-muted">B</span>
              </p>
              <p>
                <span className="font-bold text-violet-300">B</span>
                <span className="text-text-dim">: </span>
                <span className="text-text-muted">A, C</span>
              </p>
              <p>
                <span className="font-bold text-violet-300">C</span>
                <span className="text-text-dim">: </span>
                <span className="text-text-muted">B</span>
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="border-t border-border bg-emerald-500/5 px-6 py-10 sm:px-10">
        <SectionHeading icon={Boxes} color="emerald">
          Applications of Graphs
        </SectionHeading>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {[
            ["Road Networks / Maps", "Intersections are vertices, roads are weighted edges, GPS apps run shortest-path algorithms over this graph."],
            ["Social Networks", "People are vertices, friendships/follows are edges, used for friend suggestions and community detection."],
            ["The Web", "Pages are vertices, hyperlinks are directed edges, this is exactly the graph PageRank runs over."],
            ["Dependency Graphs", "Build systems and package managers model 'depends on' as directed edges, and must process them in a valid order (no cycles allowed)."],
            ["Circuit Design", "Components are vertices, wires are edges, used to detect short circuits and plan layouts."],
            ["Recommendation Systems", "Users and items as vertices, interactions as edges, used to suggest what you might like next."],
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
          C Implementation (Preview)
        </SectionHeading>
        <p className="mb-4 text-sm leading-relaxed text-text-muted text-justify">
          A graph is simply vertices plus edges, represented here as a matrix for a quick preview. The Adjacency
          Matrix and Adjacency List cards below cover both representations, and their real tradeoffs, in full.
        </p>
        <div className="overflow-hidden rounded-lg border border-border-soft">
          <CodeBlock code={C_CODE} language="c" />
        </div>
      </div>

      <div className="border-t border-border bg-sky-500/5 px-6 py-8 sm:px-10">
        <SectionHeading icon={Workflow} color="sky">
          Keep Exploring
        </SectionHeading>
        <p className="mb-5 text-sm leading-relaxed text-text-muted text-justify">
          See exactly how a graph is laid out in memory, two different ways, with the same worked example.
        </p>
        <div className="flex flex-wrap gap-3">
          <LinkButton href="/user/visualizer/data-structures/graph/adjacency-matrix" variant="primary">
            Adjacency Matrix
          </LinkButton>
          <LinkButton href="/user/visualizer/data-structures/graph/adjacency-list" variant="secondary">
            Adjacency List
          </LinkButton>
        </div>
      </div>

      <div className="border-t border-border px-6 py-10 sm:px-10">
        <SectionHeading icon={HelpCircle} color="accent">
          Test Your Understanding
        </SectionHeading>
        <p className="mb-6 text-sm leading-relaxed text-text-muted">9 questions covering everything above.</p>
        <QuizPanel questions={graphConceptsQuiz} language="c" />
      </div>
    </div>
  );
}
