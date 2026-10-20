import type { ExecutionStep, ExecutionTrace, OperationDef } from "@/lib/engine/types";
import { weightedNeighbors } from "@/lib/topics/_shared/weightedGraph";
import type { DijkstraState, DijkstraInput } from "./types";

export function runDijkstra(input: DijkstraInput): ExecutionTrace<DijkstraState> {
  const { vertices, edges, directed, source } = input;
  const steps: ExecutionStep<DijkstraState>[] = [];
  const distances: Record<number, number> = {};
  vertices.forEach((v) => (distances[v] = Infinity));
  distances[source] = 0;
  const visited = new Set<number>();

  function push(tag: string, explanation: string, opts: { activeVertex?: number | null; highlightEdge?: [number, number] | null; isFinal?: boolean } = {}) {
    steps.push({
      state: {
        vertices: [...vertices],
        edges: [...edges],
        directed,
        distances: { ...distances },
        visited: [...visited],
        activeVertex: opts.activeVertex ?? null,
        highlightEdge: opts.highlightEdge ?? null,
        frontier: vertices.filter((v) => !visited.has(v) && distances[v] < Infinity),
      },
      tag,
      explanation,
      isFinal: opts.isFinal ?? false,
    });
  }

  if (!vertices.includes(source)) {
    push("error", `Source vertex ${source} is not in the graph.`, { isFinal: true });
    return { operationLabel: "Dijkstra", steps };
  }

  push("start", `Initialize distance[${source}] = 0 and every other vertex's distance to infinity.`);

  while (true) {
    let u: number | null = null;
    let best = Infinity;
    for (const v of vertices) {
      if (!visited.has(v) && distances[v] < best) {
        best = distances[v];
        u = v;
      }
    }
    if (u === null) break;

    visited.add(u);
    push("extract-min", `Extract the closest unvisited vertex: ${u} (distance ${distances[u]}). It is now finalized.`, { activeVertex: u });

    for (const e of weightedNeighbors(edges, directed, u)) {
      const candidate = distances[u] + e.weight;
      if (candidate < distances[e.to]) {
        const old = distances[e.to];
        distances[e.to] = candidate;
        push(
          "relax",
          `Relax edge ${u} → ${e.to} (weight ${e.weight}): ${old === Infinity ? "∞" : old} → ${candidate} — shorter path found.`,
          { activeVertex: u, highlightEdge: [u, e.to] }
        );
      } else {
        push(
          "relax",
          `Edge ${u} → ${e.to} (weight ${e.weight}): ${distances[u]} + ${e.weight} = ${candidate} is not shorter than the current ${
            distances[e.to] === Infinity ? "∞" : distances[e.to]
          } — no update.`,
          { activeVertex: u, highlightEdge: [u, e.to] }
        );
      }
    }
  }

  push("done", `All reachable vertices finalized. Shortest distances from ${source}: ${vertices.map((v) => `${v}=${distances[v] === Infinity ? "∞" : distances[v]}`).join(", ")}.`, { isFinal: true });

  return { operationLabel: "Dijkstra", steps };
}

export const dijkstraOperation: OperationDef<DijkstraInput, DijkstraState> = {
  id: "dijkstra",
  label: "Dijkstra",
  description:
    "Find shortest paths from a source vertex to every other vertex. Repeatedly finalize the closest unvisited vertex, then relax its outgoing edges.",
  run: runDijkstra,
  complexity: {
    time: { single: "O((V + E) log V) with a binary-heap priority queue; O(V²) with the simple linear scan shown here" },
    space: "O(V)",
    notes: ["Requires non-negative edge weights — a negative edge can make an already-finalized vertex's distance wrong. Use Bellman-Ford if negative weights are possible."],
  },
  sourceByLanguage: {
    cpp: {
      code: `vector<int> dijkstra(int source, int n, vector<vector<pair<int,int>>>& adj) {
    vector<int> dist(n, INT_MAX);
    vector<bool> visited(n, false);
    dist[source] = 0;
    for (int i = 0; i < n; i++) {
        int u = -1, best = INT_MAX;
        for (int v = 0; v < n; v++) {
            if (!visited[v] && dist[v] < best) { best = dist[v]; u = v; }
        }
        if (u == -1) break;
        visited[u] = true;
        for (auto& [v, w] : adj[u]) {
            if (dist[u] + w < dist[v]) {
                dist[v] = dist[u] + w;
            }
        }
    }
    return dist;
}`,
      lineMap: { start: 4, "extract-min": 11, relax: 15, done: 18 },
    },
    python: {
      code: `def dijkstra(source, n, adj):
    dist = [float('inf')] * n
    visited = [False] * n
    dist[source] = 0
    for _ in range(n):
        u, best = -1, float('inf')
        for v in range(n):
            if not visited[v] and dist[v] < best:
                best, u = dist[v], v
        if u == -1:
            break
        visited[u] = True
        for v, w in adj[u]:
            if dist[u] + w < dist[v]:
                dist[v] = dist[u] + w
    return dist`,
      lineMap: { start: 4, "extract-min": 12, relax: 15, done: 16 },
    },
    java: {
      code: `int[] dijkstra(int source, int n, List<int[]>[] adj) {
    int[] dist = new int[n];
    Arrays.fill(dist, Integer.MAX_VALUE);
    boolean[] visited = new boolean[n];
    dist[source] = 0;
    for (int i = 0; i < n; i++) {
        int u = -1, best = Integer.MAX_VALUE;
        for (int v = 0; v < n; v++) {
            if (!visited[v] && dist[v] < best) { best = dist[v]; u = v; }
        }
        if (u == -1) break;
        visited[u] = true;
        for (int[] edge : adj[u]) {
            int v = edge[0], w = edge[1];
            if (dist[u] + w < dist[v]) {
                dist[v] = dist[u] + w;
            }
        }
    }
    return dist;
}`,
      lineMap: { start: 5, "extract-min": 12, relax: 16, done: 20 },
    },
    c: {
      code: `void dijkstra(int source, int n, int adj[][MAX_V], int weight[][MAX_V], int degree[], int dist[]) {
    int visited[MAX_V] = {0};
    for (int i = 0; i < n; i++) dist[i] = INT_MAX;
    dist[source] = 0;
    for (int i = 0; i < n; i++) {
        int u = -1, best = INT_MAX;
        for (int v = 0; v < n; v++) {
            if (!visited[v] && dist[v] < best) { best = dist[v]; u = v; }
        }
        if (u == -1) break;
        visited[u] = 1;
        for (int k = 0; k < degree[u]; k++) {
            int v = adj[u][k], w = weight[u][k];
            if (dist[u] + w < dist[v]) {
                dist[v] = dist[u] + w;
            }
        }
    }
}`,
      lineMap: { start: 4, "extract-min": 11, relax: 15, done: 19 },
    },
  },
};
