import type { LearnInfo } from "@/lib/engine/types";

export const dijkstraLearnInfo: LearnInfo = {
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
};
