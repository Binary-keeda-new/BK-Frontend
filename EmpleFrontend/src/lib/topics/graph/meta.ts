import type { LearnInfo } from "@/lib/engine/types";

export const graphLearnInfo: LearnInfo = {
  problemStatement: {
    description:
      "Given a graph defined by a vertex list and an edge list (toggle between undirected and directed), implement AddVertex, AddEdge, RemoveEdge, Breadth-First Search (BFS), and Depth-First Search (DFS) from a chosen start vertex. BFS must explore level by level with a FIFO queue, so the first time it reaches any vertex is guaranteed to be via a shortest path by edge count; DFS explores as far as possible down one branch before backtracking, using a LIFO stack.",
    constraints: [
      "1 <= number of vertices <= 20",
      "Vertex labels are unique integers; every edge is unweighted (implicit weight 1).",
      "Self-loops (from == to) are rejected, and duplicate edges are rejected.",
      "BFS and DFS only visit the connected component reachable from the chosen start vertex.",
    ],
    example: {
      input: "vertices = [1,2,3,4,5,6], edges = {1-2, 1-3, 2-4, 3-4, 4-5} (undirected); BFS(start = 1)",
      output: "Visit order: [1, 2, 3, 4, 5]",
      explanation: "Vertex 6 has no edge connecting it to the rest of the graph, so BFS never discovers it — it only ever visits the connected component containing the start vertex.",
    },
  },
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
  diagram:
    '<svg viewBox="0 0 560 220" xmlns="http://www.w3.org/2000/svg" width="100%" style="max-width:560px"><defs><marker id="arrow-graph" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 0 L 10 5 L 0 10 z" fill="var(--text-muted)" /></marker></defs><text x="10" y="18" font-family="system-ui, sans-serif" font-size="12" fill="var(--text-secondary)">BFS(start=1): visit order [1, 2, 3, 4, 5] — vertex 6 is unreachable</text><line x1="80" y1="110" x2="200" y2="60" stroke="var(--accent-green)" stroke-width="2"/><line x1="80" y1="110" x2="200" y2="160" stroke="var(--accent-green)" stroke-width="2"/><line x1="200" y1="60" x2="330" y2="110" stroke="var(--border-subtle)" stroke-width="1.5"/><line x1="200" y1="160" x2="330" y2="110" stroke="var(--border-subtle)" stroke-width="1.5"/><line x1="330" y1="110" x2="460" y2="110" stroke="var(--accent-cyan)" stroke-width="2" marker-end="url(#arrow-graph)"/><g font-family="system-ui, sans-serif" font-size="13" font-weight="600" fill="var(--text-primary)" text-anchor="middle"><circle cx="80" cy="110" r="22" fill="var(--accent-green)" fill-opacity="0.15" stroke="var(--accent-green)" stroke-width="2"/><text x="80" y="115">1</text><circle cx="200" cy="60" r="22" fill="var(--accent-green)" fill-opacity="0.15" stroke="var(--accent-green)" stroke-width="2"/><text x="200" y="65">2</text><circle cx="200" cy="160" r="22" fill="var(--accent-green)" fill-opacity="0.15" stroke="var(--accent-green)" stroke-width="2"/><text x="200" y="165">3</text><circle cx="330" cy="110" r="22" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5"/><text x="330" y="115">4</text><circle cx="460" cy="110" r="22" fill="var(--accent-cyan)" fill-opacity="0.15" stroke="var(--accent-cyan)" stroke-width="2"/><text x="460" y="115">5</text><circle cx="460" cy="190" r="20" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" stroke-dasharray="4 3"/><text x="460" y="195">6</text></g><text x="460" y="215" font-family="system-ui, sans-serif" font-size="11" fill="var(--text-muted)" text-anchor="middle">isolated — never visited</text></svg>',
};
