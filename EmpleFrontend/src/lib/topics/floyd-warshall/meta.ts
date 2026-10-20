import type { LearnInfo } from "@/lib/engine/types";

export const floydWarshallLearnInfo: LearnInfo = {
  whatIsIt:
    "Floyd-Warshall computes the shortest distance between EVERY pair of vertices in a weighted graph in one algorithm, using dynamic programming over a distance matrix.",
  whyUseful:
    "When you need all-pairs shortest paths (not just from one source), Floyd-Warshall's O(V³) beats running Dijkstra or Bellman-Ford from every single vertex, and its matrix-based approach is remarkably simple to implement correctly.",
  howItWorks: [
    "Start with a distance matrix built directly from the graph's edges (∞ where no direct edge exists, 0 on the diagonal).",
    "For each vertex k, treat it as a candidate 'waypoint': for every pair (i, j), check if routing i → k → j is shorter than the current best known i → j.",
    "After considering every vertex as a waypoint, the matrix holds the true shortest distance between every pair.",
  ],
  limitations: [
    "O(V³) time and O(V²) space — doesn't scale to large graphs the way a sparse-graph algorithm like Dijkstra (run per source) can.",
    "Works with negative edge weights but NOT negative cycles — a negative cycle makes some entries incorrectly keep decreasing.",
  ],
};
