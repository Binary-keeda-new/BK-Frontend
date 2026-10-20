import type { ExecutionStep, ExecutionTrace, OperationDef } from "@/lib/engine/types";
import type { FloydWarshallState, FloydWarshallInput } from "./types";

export function runFloydWarshall(input: FloydWarshallInput): ExecutionTrace<FloydWarshallState> {
  const { vertices, edges } = input;
  const n = vertices.length;
  const idx = new Map(vertices.map((v, i) => [v, i]));
  const steps: ExecutionStep<FloydWarshallState>[] = [];

  const matrix: number[][] = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? 0 : Infinity)));
  for (const e of edges) {
    const fi = idx.get(e.from)!;
    const ti = idx.get(e.to)!;
    matrix[fi][ti] = Math.min(matrix[fi][ti], e.weight);
  }

  function push(tag: string, explanation: string, opts: { k?: number | null; i?: number | null; j?: number | null; improved?: boolean; isFinal?: boolean } = {}) {
    steps.push({
      state: {
        vertices: [...vertices],
        matrix: matrix.map((row) => [...row]),
        k: opts.k ?? null,
        i: opts.i ?? null,
        j: opts.j ?? null,
        improved: opts.improved ?? false,
      },
      tag,
      explanation,
      isFinal: opts.isFinal ?? false,
    });
  }

  push("start", `Initialize the distance matrix directly from the graph's edges (∞ where no edge exists, 0 on the diagonal).`);

  for (let k = 0; k < n; k++) {
    push("choose-k", `Consider vertex ${vertices[k]} as an intermediate stop for every pair of vertices.`, { k: vertices[k] });
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        if (i === j) continue;
        const through = matrix[i][k] === Infinity || matrix[k][j] === Infinity ? Infinity : matrix[i][k] + matrix[k][j];
        if (through < matrix[i][j]) {
          const old = matrix[i][j];
          matrix[i][j] = through;
          push(
            "update",
            `dist[${vertices[i]}][${vertices[j]}]: going through ${vertices[k]} gives ${through}, better than ${old === Infinity ? "∞" : old} — update.`,
            { k: vertices[k], i: vertices[i], j: vertices[j], improved: true }
          );
        } else {
          push(
            "check",
            `dist[${vertices[i]}][${vertices[j]}]: through ${vertices[k]} would be ${through === Infinity ? "∞" : through}, not better than ${matrix[i][j] === Infinity ? "∞" : matrix[i][j]} — no change.`,
            { k: vertices[k], i: vertices[i], j: vertices[j], improved: false }
          );
        }
      }
    }
  }

  push("done", "All intermediate vertices considered. The matrix now holds every pair's shortest distance.", { isFinal: true });

  return { operationLabel: "Floyd-Warshall", steps };
}

export const floydWarshallOperation: OperationDef<FloydWarshallInput, FloydWarshallState> = {
  id: "floyd-warshall",
  label: "Floyd-Warshall",
  description:
    "Find the shortest distance between every pair of vertices. For each candidate intermediate vertex k, check whether routing i → k → j beats the current best i → j.",
  run: runFloydWarshall,
  complexity: {
    time: { single: "O(V³) — three nested loops over every vertex" },
    space: "O(V²) for the distance matrix",
    notes: ["Works with negative edges (but not negative cycles), and directly gives ALL pairs' shortest distances in one pass — unlike running Dijkstra or Bellman-Ford from every vertex separately."],
  },
  sourceByLanguage: {
    cpp: {
      code: `void floydWarshall(int n, vector<vector<int>>& dist) {
    for (int k = 0; k < n; k++) {
        for (int i = 0; i < n; i++) {
            for (int j = 0; j < n; j++) {
                if (dist[i][k] != INT_MAX && dist[k][j] != INT_MAX &&
                    dist[i][k] + dist[k][j] < dist[i][j]) {
                    dist[i][j] = dist[i][k] + dist[k][j];
                }
            }
        }
    }
}`,
      lineMap: { start: 1, "choose-k": 2, check: 5, update: 7 },
    },
    python: {
      code: `def floyd_warshall(n, dist):
    for k in range(n):
        for i in range(n):
            for j in range(n):
                if dist[i][k] != float('inf') and dist[k][j] != float('inf') \\
                        and dist[i][k] + dist[k][j] < dist[i][j]:
                    dist[i][j] = dist[i][k] + dist[k][j]
    return dist`,
      lineMap: { start: 1, "choose-k": 2, check: 5, update: 7 },
    },
    java: {
      code: `void floydWarshall(int n, int[][] dist) {
    for (int k = 0; k < n; k++) {
        for (int i = 0; i < n; i++) {
            for (int j = 0; j < n; j++) {
                if (dist[i][k] != Integer.MAX_VALUE && dist[k][j] != Integer.MAX_VALUE &&
                    dist[i][k] + dist[k][j] < dist[i][j]) {
                    dist[i][j] = dist[i][k] + dist[k][j];
                }
            }
        }
    }
}`,
      lineMap: { start: 1, "choose-k": 2, check: 5, update: 7 },
    },
    c: {
      code: `void floydWarshall(int n, int dist[][MAX_V]) {
    for (int k = 0; k < n; k++) {
        for (int i = 0; i < n; i++) {
            for (int j = 0; j < n; j++) {
                if (dist[i][k] != INT_MAX && dist[k][j] != INT_MAX &&
                    dist[i][k] + dist[k][j] < dist[i][j]) {
                    dist[i][j] = dist[i][k] + dist[k][j];
                }
            }
        }
    }
}`,
      lineMap: { start: 1, "choose-k": 2, check: 5, update: 7 },
    },
  },
};
