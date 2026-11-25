import type { LearnInfo } from "@/lib/engine/types";

export const dijkstraLearnInfo: LearnInfo = {
  problemStatement: {
    description:
      "Given a weighted graph with non-negative edge weights and a designated source vertex, find the length of the shortest path from the source to every other vertex in the graph.",
    constraints: [
      "1 <= number of vertices <= 50",
      "0 <= edge weight <= 1000",
      "Edge weights are non-negative — Dijkstra's correctness depends on this.",
      "The graph may be disconnected; unreachable vertices keep distance infinity.",
      "The source must be one of the graph's vertices.",
    ],
    example: {
      input: "vertices = [1..6], source = 1, edges = (1-2,7) (1-3,9) (1-6,14) (2-3,10) (2-4,15) (3-4,11) (3-6,2) (4-5,6) (5-6,9)",
      output: "distance = {1: 0, 2: 7, 3: 9, 4: 20, 5: 20, 6: 11}",
      explanation:
        "Vertex 3 is finalized early at distance 9, which lets the cheap edge 3-6 (weight 2) relax vertex 6 down to 11 — cheaper than the direct edge 1-6 (weight 14).",
    },
  },
  whatIsIt:
    "Dijkstra's algorithm finds the shortest path from a single source vertex to every other vertex in a weighted graph.",
  whyUseful:
    "It's the standard solution for shortest-path problems with non-negative weights — routing/navigation systems, network packet routing, and many graph-based optimization problems all build on it.",
  howItWorks: [
    "Initialize every vertex's distance to infinity except the source, which is 0.",
    "Repeatedly pick the unvisited vertex with the smallest known distance and mark it finalized — once finalized, its distance is guaranteed correct.",
    "Relax every outgoing edge of that vertex: if going through it gives a shorter path to a neighbor, update the neighbor's distance.",
    "Stop once every reachable vertex is finalized.",
  ],
  limitations: [
    "Requires non-negative edge weights. A negative edge could make an already-finalized vertex's distance incorrect, since Dijkstra never revisits a finalized vertex. Use Bellman-Ford when negative weights are possible.",
  ],
  diagram: `<svg viewBox="0 0 640 260" xmlns="http://www.w3.org/2000/svg" width="100%" style="max-width:640px">
  <text x="20" y="20" font-family="system-ui, sans-serif" font-size="12" fill="var(--text-secondary)">1 -&gt; 3 -&gt; 6 (9 + 2 = 11) beats the direct edge 1 -&gt; 6 (14)</text>
  <line x1="60" y1="140" x2="190" y2="50" stroke="var(--border-subtle)" stroke-width="1.5" />
  <text x="115" y="88" font-size="10" fill="var(--text-muted)">7</text>
  <line x1="60" y1="140" x2="190" y2="220" stroke="var(--accent-cyan)" stroke-width="2.5" />
  <text x="115" y="188" font-size="10" fill="var(--text-muted)">9</text>
  <line x1="60" y1="140" x2="340" y2="220" stroke="var(--border-subtle)" stroke-width="1.5" />
  <text x="190" y="195" font-size="10" fill="var(--text-muted)">14</text>
  <line x1="190" y1="50" x2="190" y2="220" stroke="var(--border-subtle)" stroke-width="1.5" />
  <text x="198" y="138" font-size="10" fill="var(--text-muted)">10</text>
  <line x1="190" y1="50" x2="340" y2="50" stroke="var(--border-subtle)" stroke-width="1.5" />
  <text x="258" y="44" font-size="10" fill="var(--text-muted)">15</text>
  <line x1="190" y1="220" x2="340" y2="50" stroke="var(--border-subtle)" stroke-width="1.5" />
  <text x="275" y="140" font-size="10" fill="var(--text-muted)">11</text>
  <line x1="190" y1="220" x2="340" y2="220" stroke="var(--accent-cyan)" stroke-width="2.5" />
  <text x="258" y="238" font-size="10" fill="var(--text-muted)">2</text>
  <line x1="340" y1="50" x2="480" y2="140" stroke="var(--border-subtle)" stroke-width="1.5" />
  <text x="418" y="88" font-size="10" fill="var(--text-muted)">6</text>
  <line x1="340" y1="220" x2="480" y2="140" stroke="var(--border-subtle)" stroke-width="1.5" />
  <text x="418" y="188" font-size="10" fill="var(--text-muted)">9</text>
  <circle cx="60" cy="140" r="16" fill="var(--bg-panel)" stroke="var(--accent-cyan)" stroke-width="2.5" />
  <text x="60" y="140" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">1</text>
  <circle cx="190" cy="50" r="16" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" />
  <text x="190" y="50" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">2</text>
  <circle cx="190" cy="220" r="16" fill="var(--bg-panel)" stroke="var(--accent-cyan)" stroke-width="2.5" />
  <text x="190" y="220" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">3</text>
  <circle cx="340" cy="50" r="16" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" />
  <text x="340" y="50" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">4</text>
  <circle cx="480" cy="140" r="16" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" />
  <text x="480" y="140" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">5</text>
  <circle cx="340" cy="220" r="16" fill="var(--bg-panel)" stroke="var(--accent-cyan)" stroke-width="2.5" />
  <text x="340" y="220" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">6</text>
  <text x="400" y="20" font-family="system-ui, sans-serif" font-size="12" fill="var(--text-secondary)">dist[6] = 11</text>
</svg>`,
};
