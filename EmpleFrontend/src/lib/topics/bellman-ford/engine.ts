import type { ExecutionStep, ExecutionTrace, OperationDef } from "@/lib/engine/types";
import type { BellmanFordState, BellmanFordInput } from "./types";

export function runBellmanFord(input: BellmanFordInput): ExecutionTrace<BellmanFordState> {
  const { vertices, edges, directed, source } = input;
  const steps: ExecutionStep<BellmanFordState>[] = [];
  const distances: Record<number, number> = {};
  vertices.forEach((v) => (distances[v] = Infinity));
  distances[source] = 0;

  function push(
    tag: string,
    explanation: string,
    opts: { activeVertex?: number | null; highlightEdge?: [number, number] | null; isFinal?: boolean; pass?: number; negativeCycle?: boolean | null } = {}
  ) {
    steps.push({
      state: {
        vertices: [...vertices],
        edges: [...edges],
        directed,
        distances: { ...distances },
        visited: [],
        activeVertex: opts.activeVertex ?? null,
        highlightEdge: opts.highlightEdge ?? null,
        frontier: [],
        negativeCycle: opts.negativeCycle ?? null,
        pass: opts.pass ?? 0,
      },
      tag,
      explanation,
      isFinal: opts.isFinal ?? false,
    });
  }

  push("start", `Initialize distance[${source}] = 0 and every other vertex's distance to infinity. Relax every edge, ${vertices.length - 1} times.`);

  for (let pass = 1; pass <= vertices.length - 1; pass++) {
    push("pass-start", `Pass ${pass} of ${vertices.length - 1}: relax every edge once.`, { pass });
    const edgeList = directed ? edges : edges.flatMap((e) => [e, { from: e.to, to: e.from, weight: e.weight }]);
    for (const e of edgeList) {
      if (distances[e.from] === Infinity) continue;
      const candidate = distances[e.from] + e.weight;
      if (candidate < distances[e.to]) {
        const old = distances[e.to];
        distances[e.to] = candidate;
        push("relax", `Relax ${e.from} → ${e.to} (weight ${e.weight}): ${old === Infinity ? "∞" : old} → ${candidate}.`, {
          activeVertex: e.from,
          highlightEdge: [e.from, e.to],
          pass,
        });
      }
    }
  }

  // One extra pass: if anything still improves, there is a negative cycle reachable from the source.
  let hasNegativeCycle = false;
  const edgeList = directed ? edges : edges.flatMap((e) => [e, { from: e.to, to: e.from, weight: e.weight }]);
  for (const e of edgeList) {
    if (distances[e.from] === Infinity) continue;
    if (distances[e.from] + e.weight < distances[e.to]) {
      hasNegativeCycle = true;
      break;
    }
  }

  if (hasNegativeCycle) {
    push("negative-cycle", "An extra relaxation pass still finds an improvement — the graph has a negative-weight cycle reachable from the source.", {
      isFinal: true,
      negativeCycle: true,
    });
  } else {
    push(
      "done",
      `No negative cycle. Shortest distances from ${source}: ${vertices.map((v) => `${v}=${distances[v] === Infinity ? "∞" : distances[v]}`).join(", ")}.`,
      { isFinal: true, negativeCycle: false }
    );
  }

  return { operationLabel: "Bellman-Ford", steps };
}

export const bellmanFordOperation: OperationDef<BellmanFordInput, BellmanFordState> = {
  id: "bellman-ford",
  label: "Bellman-Ford",
  description:
    "Find shortest paths from a source vertex, tolerating negative edge weights. Relax every edge V-1 times, then run one more pass to check for a negative-weight cycle.",
  run: runBellmanFord,
  complexity: {
    time: { single: "O(V · E) — V-1 passes, each relaxing every edge" },
    space: "O(V)",
    notes: ["Slower than Dijkstra, but works with negative edge weights and can detect negative cycles — Dijkstra can do neither."],
  },
  sourceByLanguage: {
    cpp: {
      code: `bool bellmanFord(int source, int n, vector<array<int,3>>& edges, vector<int>& dist) {
    dist.assign(n, INT_MAX);
    dist[source] = 0;
    for (int i = 0; i < n - 1; i++) {
        for (auto& [u, v, w] : edges) {
            if (dist[u] != INT_MAX && dist[u] + w < dist[v]) {
                dist[v] = dist[u] + w;
            }
        }
    }
    for (auto& [u, v, w] : edges) {
        if (dist[u] != INT_MAX && dist[u] + w < dist[v]) {
            return false; // negative cycle
        }
    }
    return true;
}`,
      lineMap: { start: 3, "pass-start": 4, relax: 7, "negative-cycle": 13, done: 16 },
    },
    python: {
      code: `def bellman_ford(source, n, edges):
    dist = [float('inf')] * n
    dist[source] = 0
    for _ in range(n - 1):
        for u, v, w in edges:
            if dist[u] != float('inf') and dist[u] + w < dist[v]:
                dist[v] = dist[u] + w
    for u, v, w in edges:
        if dist[u] != float('inf') and dist[u] + w < dist[v]:
            return None  # negative cycle
    return dist`,
      lineMap: { start: 3, "pass-start": 4, relax: 7, "negative-cycle": 10, done: 11 },
    },
    java: {
      code: `int[] bellmanFord(int source, int n, int[][] edges) {
    int[] dist = new int[n];
    Arrays.fill(dist, Integer.MAX_VALUE);
    dist[source] = 0;
    for (int i = 0; i < n - 1; i++) {
        for (int[] e : edges) {
            int u = e[0], v = e[1], w = e[2];
            if (dist[u] != Integer.MAX_VALUE && dist[u] + w < dist[v]) {
                dist[v] = dist[u] + w;
            }
        }
    }
    for (int[] e : edges) {
        int u = e[0], v = e[1], w = e[2];
        if (dist[u] != Integer.MAX_VALUE && dist[u] + w < dist[v]) {
            return null; // negative cycle
        }
    }
    return dist;
}`,
      lineMap: { start: 4, "pass-start": 5, relax: 9, "negative-cycle": 16, done: 19 },
    },
    c: {
      code: `int bellmanFord(int source, int n, int edgeU[], int edgeV[], int edgeW[], int edgeCount, int dist[]) {
    for (int i = 0; i < n; i++) dist[i] = INT_MAX;
    dist[source] = 0;
    for (int i = 0; i < n - 1; i++) {
        for (int j = 0; j < edgeCount; j++) {
            int u = edgeU[j], v = edgeV[j], w = edgeW[j];
            if (dist[u] != INT_MAX && dist[u] + w < dist[v]) {
                dist[v] = dist[u] + w;
            }
        }
    }
    for (int j = 0; j < edgeCount; j++) {
        int u = edgeU[j], v = edgeV[j], w = edgeW[j];
        if (dist[u] != INT_MAX && dist[u] + w < dist[v]) {
            return 0; // negative cycle
        }
    }
    return 1;
}`,
      lineMap: { start: 3, "pass-start": 4, relax: 8, "negative-cycle": 15, done: 18 },
    },
  },
};
