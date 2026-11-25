import type { LearnInfo } from "@/lib/engine/types";

export const bellmanFordLearnInfo: LearnInfo = {
  problemStatement: {
    description:
      "Given a directed, weighted graph — where edge weights may be negative — and a source vertex, find the shortest distance from the source to every other vertex. If a negative-weight cycle is reachable from the source, report that instead, since shortest paths are then undefined.",
    constraints: [
      "1 <= number of vertices <= 50",
      "-1000 <= edge weight <= 1000 (negative weights are allowed)",
      "The graph may be disconnected; unreachable vertices keep distance infinity.",
      "The edges may contain a negative-weight cycle, which must be detected rather than silently mis-computed.",
      "The source must be one of the graph's vertices.",
    ],
    example: {
      input:
        "vertices = [1..5], source = 1, directed edges = (1-2,6) (1-3,7) (2-3,8) (2-4,5) (2-5,-4) (3-4,-3) (3-5,9) (4-2,-2) (5-4,7)",
      output: "distance = {1: 0, 2: 2, 3: 7, 4: 4, 5: -2}, no negative cycle",
      explanation:
        "The edge 2 -> 5 has weight -4, so the route 1 -> 2 -> 5 (6 + (-4) = 2) is cheaper than any path that avoids it — a negative-weight shortcut Bellman-Ford finds correctly over several relaxation passes.",
    },
  },
  whatIsIt:
    "Bellman-Ford finds shortest paths from a source vertex to every other vertex, and — unlike Dijkstra — works correctly even when some edge weights are negative.",
  whyUseful:
    "Some real graphs genuinely have negative weights (e.g. currency arbitrage, where an edge weight represents a logarithmic exchange-rate cost that can be negative). Bellman-Ford handles these correctly and can even detect a negative cycle, which would make 'shortest path' undefined.",
  howItWorks: [
    "Initialize distance[source] = 0, every other vertex = infinity.",
    "Relax every edge in the graph, V-1 times in total (where V is the vertex count) — this guarantees convergence to the correct shortest distances if no negative cycle exists, since the true shortest path between any two vertices uses at most V-1 edges.",
    "Run one more relaxation pass: if anything still improves, a negative-weight cycle is reachable from the source, and shortest paths are no longer well-defined for vertices it can reach.",
  ],
  limitations: [
    "O(V·E) is significantly slower than Dijkstra's O((V+E) log V) — only use Bellman-Ford when negative weights are actually possible.",
    "It detects a negative cycle but doesn't 'fix' the distances for vertices reachable from it — their true shortest distance is undefined (−∞).",
  ],
  diagram: `<svg viewBox="0 0 640 260" xmlns="http://www.w3.org/2000/svg" width="100%" style="max-width:640px">
  <defs>
    <marker id="bfArrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M0,0 L10,5 L0,10 z" fill="var(--text-muted)" />
    </marker>
    <marker id="bfArrowHi" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M0,0 L10,5 L0,10 z" fill="var(--accent-cyan)" />
    </marker>
  </defs>
  <text x="20" y="20" font-family="system-ui, sans-serif" font-size="12" fill="var(--text-secondary)">Negative edge 2 -&gt; 5 (-4) makes 1 -&gt; 2 -&gt; 5 the cheapest route (dist = 2)</text>
  <line x1="60" y1="130" x2="190" y2="50" stroke="var(--accent-cyan)" stroke-width="2.5" marker-end="url(#bfArrowHi)" />
  <text x="110" y="78" font-size="10" fill="var(--text-muted)">6</text>
  <line x1="60" y1="130" x2="190" y2="210" stroke="var(--border-subtle)" stroke-width="1.5" marker-end="url(#bfArrow)" />
  <text x="110" y="182" font-size="10" fill="var(--text-muted)">7</text>
  <line x1="190" y1="50" x2="190" y2="210" stroke="var(--border-subtle)" stroke-width="1.5" marker-end="url(#bfArrow)" />
  <text x="198" y="134" font-size="10" fill="var(--text-muted)">8</text>
  <line x1="190" y1="50" x2="420" y2="210" stroke="var(--border-subtle)" stroke-width="1.5" marker-end="url(#bfArrow)" />
  <text x="300" y="118" font-size="10" fill="var(--text-muted)">5</text>
  <line x1="190" y1="50" x2="420" y2="50" stroke="var(--accent-cyan)" stroke-width="2.5" marker-end="url(#bfArrowHi)" />
  <text x="300" y="44" font-size="10" fill="var(--text-muted)">-4</text>
  <line x1="190" y1="210" x2="420" y2="210" stroke="var(--border-subtle)" stroke-width="1.5" marker-end="url(#bfArrow)" />
  <text x="300" y="228" font-size="10" fill="var(--text-muted)">-3</text>
  <line x1="190" y1="210" x2="420" y2="50" stroke="var(--border-subtle)" stroke-width="1.5" marker-end="url(#bfArrow)" />
  <text x="300" y="150" font-size="10" fill="var(--text-muted)">9</text>
  <line x1="420" y1="210" x2="190" y2="50" stroke="var(--border-subtle)" stroke-width="1.5" marker-end="url(#bfArrow)" />
  <text x="260" y="168" font-size="10" fill="var(--text-muted)">-2</text>
  <line x1="420" y1="50" x2="420" y2="210" stroke="var(--border-subtle)" stroke-width="1.5" marker-end="url(#bfArrow)" />
  <text x="428" y="134" font-size="10" fill="var(--text-muted)">7</text>
  <circle cx="60" cy="130" r="16" fill="var(--bg-panel)" stroke="var(--accent-cyan)" stroke-width="2.5" />
  <text x="60" y="130" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">1</text>
  <circle cx="190" cy="50" r="16" fill="var(--bg-panel)" stroke="var(--accent-cyan)" stroke-width="2.5" />
  <text x="190" y="50" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">2</text>
  <circle cx="190" cy="210" r="16" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" />
  <text x="190" y="210" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">3</text>
  <circle cx="420" cy="210" r="16" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" />
  <text x="420" y="210" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">4</text>
  <circle cx="420" cy="50" r="16" fill="var(--bg-panel)" stroke="var(--accent-cyan)" stroke-width="2.5" />
  <text x="420" y="50" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">5</text>
  <text x="470" y="20" font-family="system-ui, sans-serif" font-size="12" fill="var(--text-secondary)">dist[5] = -2</text>
</svg>`,
};
