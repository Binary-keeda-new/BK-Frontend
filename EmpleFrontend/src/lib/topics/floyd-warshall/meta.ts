import type { LearnInfo } from "@/lib/engine/types";

export const floydWarshallLearnInfo: LearnInfo = {
  problemStatement: {
    description:
      "Given a weighted graph (which may be directed, with asymmetric edge weights), find the shortest distance between every ordered pair of vertices at once, assuming there is no negative-weight cycle.",
    constraints: [
      "1 <= number of vertices <= 10 (kept small since the algorithm is O(V^3))",
      "-1000 <= edge weight <= 1000, with no negative-weight cycle reachable in the graph",
      "The graph may be directed; an edge (u, v) does not imply an edge (v, u) of the same weight.",
      "If multiple edges connect the same ordered pair of vertices, only the smallest weight matters.",
      "dist[v][v] = 0 for every vertex v.",
    ],
    example: {
      input: "vertices = [1,2,3,4], directed edges = (1→2,3) (1→4,7) (2→1,8) (2→3,2) (3→1,5) (3→4,1) (4→1,2)",
      output: "dist[2][4] = 3 (via 2 → 3 → 4), down from ∞ since there is no direct edge 2 → 4",
      explanation:
        "There is no edge directly from 2 to 4, so the initial matrix entry is ∞. When k = 3 is tried as a waypoint, dist[2][3] + dist[3][4] = 2 + 1 = 3 beats ∞, so the matrix is updated.",
    },
  },
  whatIsIt:
    "Floyd-Warshall computes the shortest distance between EVERY pair of vertices in a weighted graph in one algorithm, using dynamic programming over a distance matrix.",
  whyUseful:
    "When you need all-pairs shortest paths (not just from one source), Floyd-Warshall's O(V³) beats running Dijkstra or Bellman-Ford from every single vertex, and its matrix-based approach is remarkably simple to implement correctly.",
  howItWorks: [
    "Start with a distance matrix built directly from the graph's edges (∞ where no direct edge exists, 0 on the diagonal).",
    "For each vertex k, treat it as a candidate 'waypoint': for every pair (i, j), check if routing i → k → j is shorter than the current best known i → j.",
    "After considering every vertex as a waypoint, the matrix holds the true shortest distance between every pair.",
    "Because every vertex is eventually tried as a waypoint for every pair (i, j), the final result is correct no matter what order the vertices were processed in — no path through an earlier waypoint is ever lost, since it's already baked into the matrix by the time a later k is considered.",
  ],
  limitations: [
    "O(V³) time and O(V²) space — doesn't scale to large graphs the way a sparse-graph algorithm like Dijkstra (run per source) can.",
    "Works with negative edge weights but NOT negative cycles — a negative cycle makes some entries incorrectly keep decreasing.",
  ],
  diagram: `<svg viewBox="0 0 640 260" xmlns="http://www.w3.org/2000/svg" width="100%" style="max-width:640px">
  <defs>
    <marker id="fwArrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M0,0 L10,5 L0,10 z" fill="var(--text-muted)" />
    </marker>
    <marker id="fwArrowHi" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M0,0 L10,5 L0,10 z" fill="var(--accent-cyan)" />
    </marker>
  </defs>
  <text x="20" y="20" font-family="system-ui, sans-serif" font-size="12" fill="var(--text-secondary)">k = 3: routing 2 -&gt; 3 -&gt; 4 gives dist[2][4] = 2 + 1 = 3</text>
  <line x1="320" y1="40" x2="100" y2="160" stroke="var(--border-subtle)" stroke-width="1.5" marker-end="url(#fwArrow)" />
  <text x="190" y="92" font-size="10" fill="var(--text-muted)">3</text>
  <line x1="320" y1="40" x2="540" y2="160" stroke="var(--border-subtle)" stroke-width="1.5" marker-end="url(#fwArrow)" />
  <text x="450" y="92" font-size="10" fill="var(--text-muted)">7</text>
  <line x1="100" y1="160" x2="320" y2="230" stroke="var(--accent-cyan)" stroke-width="2.5" marker-end="url(#fwArrowHi)" />
  <text x="190" y="208" font-size="10" fill="var(--text-muted)">2</text>
  <line x1="320" y1="230" x2="540" y2="160" stroke="var(--accent-cyan)" stroke-width="2.5" marker-end="url(#fwArrowHi)" />
  <text x="450" y="208" font-size="10" fill="var(--text-muted)">1</text>
  <path d="M100,160 Q320,120 540,160" fill="none" stroke="var(--text-muted)" stroke-width="1.5" stroke-dasharray="4 4" marker-end="url(#fwArrow)" />
  <text x="320" y="110" font-family="system-ui, sans-serif" font-size="11" fill="var(--text-muted)" text-anchor="middle">direct 2 -&gt; 4: &#8734; (no edge)</text>
  <circle cx="320" cy="40" r="16" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" />
  <text x="320" y="40" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">1</text>
  <circle cx="100" cy="160" r="16" fill="var(--bg-panel)" stroke="var(--accent-cyan)" stroke-width="2.5" />
  <text x="100" y="160" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">2</text>
  <circle cx="320" cy="230" r="16" fill="var(--bg-panel)" stroke="var(--accent-cyan)" stroke-width="2.5" />
  <text x="320" y="230" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">3</text>
  <circle cx="540" cy="160" r="16" fill="var(--bg-panel)" stroke="var(--accent-cyan)" stroke-width="2.5" />
  <text x="540" y="160" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">4</text>
  <text x="320" y="258" font-family="system-ui, sans-serif" font-size="12" fill="var(--text-secondary)" text-anchor="middle">dist[2][4]: &#8734; -&gt; 3</text>
</svg>`,
};
