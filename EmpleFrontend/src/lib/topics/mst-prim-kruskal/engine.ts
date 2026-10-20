import type { ExecutionStep, ExecutionTrace, OperationDef } from "@/lib/engine/types";
import { weightedNeighbors } from "@/lib/topics/_shared/weightedGraph";
import type { MSTState, MSTInput } from "./types";

function push(
  steps: ExecutionStep<MSTState>[],
  vertices: number[],
  edges: MSTState["edges"],
  mstEdges: [number, number][],
  totalWeight: number,
  tag: string,
  explanation: string,
  opts: { visited?: number[]; activeVertex?: number | null; highlightEdge?: [number, number] | null; frontier?: number[]; rejected?: boolean; isFinal?: boolean } = {}
) {
  steps.push({
    state: {
      vertices: [...vertices],
      edges: [...edges],
      directed: false,
      distances: {},
      visited: opts.visited ?? [],
      activeVertex: opts.activeVertex ?? null,
      highlightEdge: opts.highlightEdge ?? null,
      frontier: opts.frontier ?? [],
      mstEdges: [...mstEdges],
      totalWeight,
      rejected: opts.rejected ?? false,
    },
    tag,
    explanation,
    isFinal: opts.isFinal ?? false,
  });
}

export function runPrims(input: MSTInput): ExecutionTrace<MSTState> {
  const { vertices, edges } = input;
  const steps: ExecutionStep<MSTState>[] = [];
  const mstEdges: [number, number][] = [];
  let totalWeight = 0;
  const start = vertices[0];
  const inTree = new Set<number>([start]);

  push(steps, vertices, edges, mstEdges, totalWeight, "start", `Start the tree with an arbitrary vertex: ${start}.`, { visited: [...inTree], activeVertex: start });

  while (inTree.size < vertices.length) {
    let bestEdge: { from: number; to: number; weight: number } | null = null;
    for (const u of inTree) {
      for (const e of weightedNeighbors(edges, false, u)) {
        if (!inTree.has(e.to)) {
          if (!bestEdge || e.weight < bestEdge.weight) bestEdge = e;
        }
      }
    }
    if (!bestEdge) break; // disconnected graph
    inTree.add(bestEdge.to);
    mstEdges.push([bestEdge.from, bestEdge.to]);
    totalWeight += bestEdge.weight;
    push(
      steps,
      vertices,
      edges,
      mstEdges,
      totalWeight,
      "add-edge",
      `Cheapest edge connecting the tree to a new vertex: ${bestEdge.from} - ${bestEdge.to} (weight ${bestEdge.weight}). Add vertex ${bestEdge.to}.`,
      { visited: [...inTree], activeVertex: bestEdge.to, highlightEdge: [bestEdge.from, bestEdge.to] }
    );
  }

  push(steps, vertices, edges, mstEdges, totalWeight, "done", `Minimum spanning tree complete. Total weight: ${totalWeight}.`, { visited: [...inTree], isFinal: true });

  return { operationLabel: "Prim's", steps };
}

class UnionFind {
  parent = new Map<number, number>();
  rank = new Map<number, number>();
  constructor(vertices: number[]) {
    for (const v of vertices) {
      this.parent.set(v, v);
      this.rank.set(v, 0);
    }
  }
  find(x: number): number {
    const p = this.parent.get(x)!;
    if (p !== x) {
      const root = this.find(p);
      this.parent.set(x, root);
      return root;
    }
    return x;
  }
  union(a: number, b: number): boolean {
    const ra = this.find(a);
    const rb = this.find(b);
    if (ra === rb) return false;
    const rankA = this.rank.get(ra)!;
    const rankB = this.rank.get(rb)!;
    if (rankA < rankB) this.parent.set(ra, rb);
    else if (rankA > rankB) this.parent.set(rb, ra);
    else {
      this.parent.set(rb, ra);
      this.rank.set(ra, rankA + 1);
    }
    return true;
  }
}

export function runKruskals(input: MSTInput): ExecutionTrace<MSTState> {
  const { vertices, edges } = input;
  const steps: ExecutionStep<MSTState>[] = [];
  const mstEdges: [number, number][] = [];
  let totalWeight = 0;
  const uf = new UnionFind(vertices);

  const sorted = [...edges].sort((a, b) => a.weight - b.weight);
  push(steps, vertices, edges, mstEdges, totalWeight, "start", `Sort all ${edges.length} edges by weight ascending: ${sorted.map((e) => `${e.from}-${e.to}(${e.weight})`).join(", ")}.`);

  for (const e of sorted) {
    const ra = uf.find(e.from);
    const rb = uf.find(e.to);
    if (ra !== rb) {
      uf.union(e.from, e.to);
      mstEdges.push([e.from, e.to]);
      totalWeight += e.weight;
      push(
        steps,
        vertices,
        edges,
        mstEdges,
        totalWeight,
        "add-edge",
        `Edge ${e.from}-${e.to} (weight ${e.weight}) connects two different components — add it to the MST.`,
        { highlightEdge: [e.from, e.to], rejected: false }
      );
    } else {
      push(
        steps,
        vertices,
        edges,
        mstEdges,
        totalWeight,
        "reject-edge",
        `Edge ${e.from}-${e.to} (weight ${e.weight}) would connect two vertices already in the same component — skip it (it would create a cycle).`,
        { highlightEdge: [e.from, e.to], rejected: true }
      );
    }
    if (mstEdges.length === vertices.length - 1) break;
  }

  push(steps, vertices, edges, mstEdges, totalWeight, "done", `Minimum spanning tree complete. Total weight: ${totalWeight}.`, { isFinal: true });

  return { operationLabel: "Kruskal's", steps };
}

const sharedComplexity = {
  space: "O(V) for the visited/union-find structures",
};

export const primsOperation: OperationDef<MSTInput, MSTState> = {
  id: "prims",
  label: "Prim's",
  description: "Grow a tree from one starting vertex, always adding the cheapest edge that connects the tree to a new vertex.",
  run: runPrims,
  complexity: { time: { single: "O(E log V) with a priority queue over frontier edges" }, ...sharedComplexity },
  sourceByLanguage: {
    cpp: {
      code: `int primsMST(int n, vector<vector<pair<int,int>>>& adj) {
    vector<bool> inTree(n, false);
    inTree[0] = true;
    int totalWeight = 0;
    for (int count = 1; count < n; count++) {
        int bestU = -1, bestV = -1, bestW = INT_MAX;
        for (int u = 0; u < n; u++) {
            if (!inTree[u]) continue;
            for (auto& [v, w] : adj[u]) {
                if (!inTree[v] && w < bestW) { bestW = w; bestU = u; bestV = v; }
            }
        }
        inTree[bestV] = true;
        totalWeight += bestW;
    }
    return totalWeight;
}`,
      lineMap: { start: 3, "add-edge": 13, done: 16 },
    },
    python: {
      code: `def prims_mst(n, adj):
    in_tree = [False] * n
    in_tree[0] = True
    total_weight = 0
    for _ in range(1, n):
        best_u = best_v = -1
        best_w = float('inf')
        for u in range(n):
            if not in_tree[u]:
                continue
            for v, w in adj[u]:
                if not in_tree[v] and w < best_w:
                    best_w, best_u, best_v = w, u, v
        in_tree[best_v] = True
        total_weight += best_w
    return total_weight`,
      lineMap: { start: 3, "add-edge": 14, done: 16 },
    },
    java: {
      code: `int primsMST(int n, List<int[]>[] adj) {
    boolean[] inTree = new boolean[n];
    inTree[0] = true;
    int totalWeight = 0;
    for (int count = 1; count < n; count++) {
        int bestU = -1, bestV = -1, bestW = Integer.MAX_VALUE;
        for (int u = 0; u < n; u++) {
            if (!inTree[u]) continue;
            for (int[] edge : adj[u]) {
                int v = edge[0], w = edge[1];
                if (!inTree[v] && w < bestW) { bestW = w; bestU = u; bestV = v; }
            }
        }
        inTree[bestV] = true;
        totalWeight += bestW;
    }
    return totalWeight;
}`,
      lineMap: { start: 3, "add-edge": 14, done: 17 },
    },
    c: {
      code: `int primsMST(int n, int adj[][MAX_V], int weight[][MAX_V], int degree[]) {
    int inTree[MAX_V] = {0};
    inTree[0] = 1;
    int totalWeight = 0;
    for (int count = 1; count < n; count++) {
        int bestV = -1, bestW = INT_MAX;
        for (int u = 0; u < n; u++) {
            if (!inTree[u]) continue;
            for (int k = 0; k < degree[u]; k++) {
                int v = adj[u][k], w = weight[u][k];
                if (!inTree[v] && w < bestW) { bestW = w; bestV = v; }
            }
        }
        inTree[bestV] = 1;
        totalWeight += bestW;
    }
    return totalWeight;
}`,
      lineMap: { start: 3, "add-edge": 14, done: 17 },
    },
  },
};

export const kruskalsOperation: OperationDef<MSTInput, MSTState> = {
  id: "kruskals",
  label: "Kruskal's",
  description: "Sort every edge by weight, then greedily add each one unless it would connect two vertices already in the same component (checked via union-find).",
  run: runKruskals,
  complexity: { time: { single: "O(E log E) — dominated by sorting the edges" }, ...sharedComplexity },
  sourceByLanguage: {
    cpp: {
      code: `int find(vector<int>& parent, int x) {
    if (parent[x] != x) parent[x] = find(parent, parent[x]);
    return parent[x];
}

int kruskalsMST(int n, vector<array<int,3>>& edges) {
    sort(edges.begin(), edges.end(), [](auto& a, auto& b) { return a[2] < b[2]; });
    vector<int> parent(n);
    for (int i = 0; i < n; i++) parent[i] = i;
    int totalWeight = 0;
    for (auto& [u, v, w] : edges) {
        int ru = find(parent, u), rv = find(parent, v);
        if (ru != rv) {
            parent[ru] = rv;
            totalWeight += w;
        }
    }
    return totalWeight;
}`,
      lineMap: { start: 7, "add-edge": 15, "reject-edge": 12, done: 18 },
    },
    python: {
      code: `def find(parent, x):
    if parent[x] != x:
        parent[x] = find(parent, parent[x])
    return parent[x]

def kruskals_mst(n, edges):
    edges = sorted(edges, key=lambda e: e[2])
    parent = list(range(n))
    total_weight = 0
    for u, v, w in edges:
        ru, rv = find(parent, u), find(parent, v)
        if ru != rv:
            parent[ru] = rv
            total_weight += w
    return total_weight`,
      lineMap: { start: 7, "add-edge": 13, "reject-edge": 11, done: 15 },
    },
    java: {
      code: `int find(int[] parent, int x) {
    if (parent[x] != x) parent[x] = find(parent, parent[x]);
    return parent[x];
}

int kruskalsMST(int n, int[][] edges) {
    Arrays.sort(edges, (a, b) -> a[2] - b[2]);
    int[] parent = new int[n];
    for (int i = 0; i < n; i++) parent[i] = i;
    int totalWeight = 0;
    for (int[] e : edges) {
        int u = e[0], v = e[1], w = e[2];
        int ru = find(parent, u), rv = find(parent, v);
        if (ru != rv) {
            parent[ru] = rv;
            totalWeight += w;
        }
    }
    return totalWeight;
}`,
      lineMap: { start: 7, "add-edge": 16, "reject-edge": 13, done: 19 },
    },
    c: {
      code: `int find(int parent[], int x) {
    if (parent[x] != x) parent[x] = find(parent, parent[x]);
    return parent[x];
}

int kruskalsMST(int n, int edgeU[], int edgeV[], int edgeW[], int edgeCount) {
    // assume edges already sorted ascending by edgeW before calling
    int parent[MAX_V];
    for (int i = 0; i < n; i++) parent[i] = i;
    int totalWeight = 0;
    for (int j = 0; j < edgeCount; j++) {
        int u = edgeU[j], v = edgeV[j], w = edgeW[j];
        int ru = find(parent, u), rv = find(parent, v);
        if (ru != rv) {
            parent[ru] = rv;
            totalWeight += w;
        }
    }
    return totalWeight;
}`,
      lineMap: { start: 7, "add-edge": 16, "reject-edge": 13, done: 19 },
    },
  },
};
