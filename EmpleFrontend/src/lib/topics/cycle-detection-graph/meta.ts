import type { LearnInfo } from "@/lib/engine/types";

export const cycleDetectionLearnInfo: LearnInfo = {
  problemStatement: {
    description:
      "Given a graph (which may be directed or undirected) with V vertices and a list of edges, determine whether the graph contains at least one cycle — a path of one or more edges that starts and ends at the same vertex.",
    constraints: [
      "1 <= number of vertices <= 20",
      "0 <= number of edges <= V * (V - 1)",
      "The graph may be disconnected — every component must be checked.",
      "Whether the graph is directed or undirected is fixed for the run and changes what counts as a cycle.",
      "No self-loops are present in the input.",
    ],
    example: {
      input: "Undirected: vertices = [1,2,3,4,5], edges = (1-2), (2-3), (3-1), (3-4), (4-5)",
      output: "true (cycle: 1 - 2 - 3 - 1)",
      explanation:
        "DFS from 1 visits 2 then 3. From 3, the edge back to 1 reaches an already-visited vertex that is NOT 3's immediate parent (which is 2) — that back edge proves a cycle.",
    },
  },
  whatIsIt:
    "Cycle detection determines whether a graph contains a cycle — a path that starts and ends at the same vertex without reusing an edge.",
  whyUseful:
    "Detecting cycles is essential for things like deadlock detection in resource-allocation graphs, validating that a dependency graph (e.g. build steps, course prerequisites) has no circular dependency, and as a building block inside algorithms like Kruskal's MST and topological sort.",
  howItWorks: [
    "Run a DFS from every unvisited vertex (to cover disconnected components too).",
    "In an UNDIRECTED graph: track each DFS call's parent. A back edge to any already-visited vertex that ISN'T the immediate parent means a cycle — the edge back to the parent is just the reverse of the tree edge you came in on, not a real cycle.",
    "In a DIRECTED graph: track which vertices are currently on the active recursion stack. A back edge to a vertex visited earlier but no longer on the stack is harmless (it's a valid 'cross edge' or 'forward edge'); a back edge to a vertex STILL on the stack means you've looped back to an ancestor — a real cycle.",
    "As soon as one disallowed back edge is found, stop immediately and report a cycle. If DFS finishes exploring every vertex in every component without ever finding one, the graph is acyclic.",
  ],
  limitations: [
    "This implementation assumes a simple graph (no self-loops counted specially); a self-loop edge (u, u) would trivially be a cycle in either mode.",
  ],
  diagram: `<svg viewBox="0 0 640 220" xmlns="http://www.w3.org/2000/svg" width="100%" style="max-width:640px">
  <text x="20" y="20" font-family="system-ui, sans-serif" font-size="12" fill="var(--text-secondary)">Undirected graph — DFS finds the cycle 1 - 2 - 3 - 1</text>
  <line x1="100" y1="90" x2="220" y2="40" stroke="var(--accent-cyan)" stroke-width="2.5" />
  <line x1="220" y1="40" x2="220" y2="150" stroke="var(--accent-cyan)" stroke-width="2.5" />
  <line x1="220" y1="150" x2="100" y2="90" stroke="var(--accent-cyan)" stroke-width="2.5" />
  <line x1="220" y1="150" x2="350" y2="150" stroke="var(--border-subtle)" stroke-width="1.5" />
  <line x1="350" y1="150" x2="470" y2="150" stroke="var(--border-subtle)" stroke-width="1.5" />
  <circle cx="100" cy="90" r="16" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" />
  <text x="100" y="90" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">1</text>
  <circle cx="220" cy="40" r="16" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" />
  <text x="220" y="40" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">2</text>
  <circle cx="220" cy="150" r="16" fill="var(--bg-panel)" stroke="var(--accent-cyan)" stroke-width="2.5" />
  <text x="220" y="150" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">3</text>
  <circle cx="350" cy="150" r="16" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" />
  <text x="350" y="150" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">4</text>
  <circle cx="470" cy="150" r="16" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" />
  <text x="470" y="150" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">5</text>
  <text x="140" y="185" font-family="system-ui, sans-serif" font-size="11" fill="var(--text-muted)">DFS: 1 -&gt; 2 -&gt; 3, then edge 3-1 hits visited, non-parent vertex 1</text>
  <text x="300" y="200" font-family="system-ui, sans-serif" font-size="12" fill="var(--accent-cyan)">cycle found</text>
</svg>`,
};
