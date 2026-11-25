import type { LearnInfo } from "@/lib/engine/types";

export const mstLearnInfo: LearnInfo = {
  problemStatement: {
    description:
      "Given a connected, weighted, undirected graph, find a spanning tree — a subset of V-1 edges that connects all V vertices without forming a cycle — whose total edge weight is the smallest possible among all spanning trees of the graph.",
    constraints: [
      "1 <= number of vertices <= 20",
      "0 <= edge weight <= 1000",
      "The graph is undirected and is assumed connected (a disconnected graph would yield a minimum spanning forest instead).",
      "At most one edge between any pair of vertices, and no self-loops.",
      "Edge weights may repeat, so more than one minimum spanning tree of the same total weight can exist.",
    ],
    example: {
      input: "vertices = [1,2,3,4,5], edges = (1-2,2) (1-3,3) (2-3,1) (2-4,4) (3-4,5) (3-5,6) (4-5,7)",
      output: "MST edges = {2-3, 1-2, 2-4, 3-5}, total weight = 13",
      explanation:
        "Kruskal's adds edges in increasing weight order (1, 2, 4, 6), skipping 1-3 and 3-4 because each would close a cycle; Prim's growing outward from vertex 1 reaches the exact same 4 edges and the same total weight of 13.",
    },
  },
  whatIsIt:
    "A minimum spanning tree (MST) connects every vertex of a weighted undirected graph using the smallest possible total edge weight, with no cycles.",
  whyUseful:
    "MSTs solve 'connect everything as cheaply as possible' problems directly — laying network cable, road, or pipeline infrastructure between locations at minimum cost.",
  howItWorks: [
    "Prim's algorithm (vertex-greedy): start from one vertex and grow a tree outward, always adding the cheapest edge that connects the current tree to a vertex not yet in it.",
    "Kruskal's algorithm (edge-greedy): sort every edge by weight, then greedily add each one — unless its two endpoints are already connected (which would create a cycle), checked efficiently with a Union-Find (Disjoint Set) structure using path compression and union-by-rank.",
    "Both algorithms are greedy, operate completely differently, yet always produce a spanning tree of the SAME minimum total weight (though the specific edges chosen can differ if there are weight ties).",
    "This works because of the 'cut property': for any partition of the vertices into two non-empty groups, the cheapest edge crossing that partition is safe to include in SOME minimum spanning tree — which is exactly the edge each algorithm greedily picks at every step.",
  ],
  limitations: ["Both assume the graph is connected — if it isn't, you get a minimum spanning FOREST (one tree per component) instead of a single tree."],
  diagram: `<svg viewBox="0 0 640 260" xmlns="http://www.w3.org/2000/svg" width="100%" style="max-width:640px">
  <text x="20" y="20" font-family="system-ui, sans-serif" font-size="12" fill="var(--text-secondary)">MST (cyan, weight 13) vs. rejected edges that would close a cycle (dashed)</text>
  <line x1="80" y1="130" x2="220" y2="50" stroke="var(--accent-cyan)" stroke-width="2.5" />
  <text x="135" y="82" font-size="10" fill="var(--text-muted)">2</text>
  <line x1="80" y1="130" x2="220" y2="210" stroke="var(--border-subtle)" stroke-width="1.5" stroke-dasharray="4 4" />
  <text x="135" y="178" font-size="10" fill="var(--text-muted)">3</text>
  <line x1="220" y1="50" x2="220" y2="210" stroke="var(--accent-cyan)" stroke-width="2.5" />
  <text x="228" y="134" font-size="10" fill="var(--text-muted)">1</text>
  <line x1="220" y1="50" x2="380" y2="50" stroke="var(--accent-cyan)" stroke-width="2.5" />
  <text x="295" y="44" font-size="10" fill="var(--text-muted)">4</text>
  <line x1="220" y1="210" x2="380" y2="50" stroke="var(--border-subtle)" stroke-width="1.5" stroke-dasharray="4 4" />
  <text x="312" y="140" font-size="10" fill="var(--text-muted)">5</text>
  <line x1="220" y1="210" x2="380" y2="210" stroke="var(--accent-cyan)" stroke-width="2.5" />
  <text x="295" y="228" font-size="10" fill="var(--text-muted)">6</text>
  <line x1="380" y1="50" x2="380" y2="210" stroke="var(--border-subtle)" stroke-width="1.5" stroke-dasharray="4 4" />
  <text x="388" y="134" font-size="10" fill="var(--text-muted)">7</text>
  <circle cx="80" cy="130" r="16" fill="var(--bg-panel)" stroke="var(--accent-cyan)" stroke-width="2.5" />
  <text x="80" y="130" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">1</text>
  <circle cx="220" cy="50" r="16" fill="var(--bg-panel)" stroke="var(--accent-cyan)" stroke-width="2.5" />
  <text x="220" y="50" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">2</text>
  <circle cx="220" cy="210" r="16" fill="var(--bg-panel)" stroke="var(--accent-cyan)" stroke-width="2.5" />
  <text x="220" y="210" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">3</text>
  <circle cx="380" cy="50" r="16" fill="var(--bg-panel)" stroke="var(--accent-cyan)" stroke-width="2.5" />
  <text x="380" y="50" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">4</text>
  <circle cx="380" cy="210" r="16" fill="var(--bg-panel)" stroke="var(--accent-cyan)" stroke-width="2.5" />
  <text x="380" y="210" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">5</text>
  <text x="440" y="130" font-family="system-ui, sans-serif" font-size="12" fill="var(--text-secondary)">total weight = 13</text>
</svg>`,
};
