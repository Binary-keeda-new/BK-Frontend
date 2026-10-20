import type { LearnInfo } from "@/lib/engine/types";

export const graphLearnInfo: LearnInfo = {
  whatIsIt:
    "A graph is a set of vertices (nodes) connected by edges. Unlike a tree or a linked list, a graph places no restriction on how vertices connect — any vertex can be linked to any number of others, and cycles are allowed. An edge can be directed (one-way, u → v) or undirected (two-way, u – v).",
  whyUseful:
    "Graphs generalize almost every other linked structure — a linked list is a graph with a single chain of edges, a tree is a graph with no cycles. They're the natural model for road networks and maps, social networks (who follows whom), dependency graphs (which package needs which), and web links.",
  howItWorks: [
    "Vertices are stored in a list; edges are stored as pairs [u, v]. For an undirected graph each edge is kept once but is treated as connecting both directions.",
    "Breadth-First Search (BFS) explores level by level using a FIFO queue: enqueue the start vertex, then repeatedly dequeue a vertex, visit it, and enqueue any of its not-yet-discovered neighbors.",
    "Depth-First Search (DFS) explores as far as possible along one path before backtracking, using a LIFO stack: push the start vertex, then repeatedly pop a vertex — if it hasn't been visited yet, visit it and push its unvisited neighbors (in reverse order, so the smallest-numbered neighbor is processed first).",
    "In an unweighted graph, BFS visits vertices in order of their distance (edge count) from the start, so the first time BFS reaches a vertex is guaranteed to be via a shortest path.",
  ],
  limitations: [
    "This visualizer only supports unweighted graphs — every edge has an implicit weight of 1. Weighted shortest-path algorithms like Dijkstra's are a separate topic.",
    "Self-loops (an edge from a vertex to itself) are not supported.",
    "DFS does NOT find shortest paths in general — only BFS guarantees the shortest path by edge-count in an unweighted graph.",
    "The C implementation represents the graph with a fixed-size adjacency matrix (int adj[MAX_V][MAX_V]) for simplicity, while the C++, Python, and Java implementations use an adjacency list. The matrix is simpler to index but wastes memory on sparse graphs and makes iterating a vertex's neighbors O(V) instead of O(degree) — see the Complexity notes.",
  ],
};
