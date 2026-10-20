import type { LearnInfo } from "@/lib/engine/types";

export const bellmanFordLearnInfo: LearnInfo = {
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
};
