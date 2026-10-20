import type { ExecutionStep, ExecutionTrace, OperationDef } from "@/lib/engine/types";
import type { CycleDetectionState, CycleDetectionInput } from "./types";

function neighborsOf(edges: [number, number][], directed: boolean, u: number): number[] {
  const out: number[] = [];
  for (const [a, b] of edges) {
    if (a === u) out.push(b);
    else if (!directed && b === u) out.push(a);
  }
  return out;
}

export function runCycleDetection(input: CycleDetectionInput): ExecutionTrace<CycleDetectionState> {
  const { vertices, edges, directed } = input;
  const steps: ExecutionStep<CycleDetectionState>[] = [];
  const visited = new Set<number>();
  const onStack = new Set<number>();
  const order: number[] = [];
  let cycleFound = false;

  function push(
    tag: string,
    explanation: string,
    opts: { activeVertex?: number | null; highlightEdge?: [number, number] | null; isFinal?: boolean } = {}
  ) {
    steps.push({
      state: {
        vertices: [...vertices],
        edges: [...edges],
        directed,
        visited: [...visited],
        activeVertex: opts.activeVertex ?? null,
        frontier: [...onStack],
        order: [...order],
        highlightEdge: opts.highlightEdge ?? null,
        cycleFound: cycleFound ? true : null,
      },
      tag,
      explanation,
      isFinal: opts.isFinal ?? false,
    });
  }

  function dfs(u: number, parent: number): boolean {
    visited.add(u);
    onStack.add(u);
    order.push(u);
    push("visit", `Visiting vertex ${u}.`, { activeVertex: u });

    for (const v of neighborsOf(edges, directed, u)) {
      if (!visited.has(v)) {
        push("check-neighbor", `Neighbor ${v} of ${u} is unvisited — recurse into it.`, {
          activeVertex: u,
          highlightEdge: [u, v],
        });
        if (dfs(v, u)) {
          onStack.delete(u);
          return true;
        }
      } else if (directed) {
        if (onStack.has(v)) {
          push(
            "back-edge-cycle",
            `Edge ${u} → ${v} leads to a vertex still on the recursion stack — cycle detected!`,
            { activeVertex: u, highlightEdge: [u, v], isFinal: true }
          );
          cycleFound = true;
          return true;
        }
        push("check-neighbor", `Neighbor ${v} is already visited but not on the current recursion stack — fine in a directed graph.`, {
          activeVertex: u,
          highlightEdge: [u, v],
        });
      } else {
        if (v !== parent) {
          push("back-edge-cycle", `Edge ${u} - ${v} reaches an already-visited vertex that isn't the parent — cycle detected!`, {
            activeVertex: u,
            highlightEdge: [u, v],
            isFinal: true,
          });
          cycleFound = true;
          return true;
        }
        // Edge back to the immediate parent is the trivial reverse of the tree edge — not a cycle.
      }
    }

    onStack.delete(u);
    push("backtrack", `Finished exploring ${u} — backtrack.`, { activeVertex: null });
    return false;
  }

  push("start", `Starting cycle detection on a ${directed ? "directed" : "undirected"} graph with ${vertices.length} vertices.`);

  for (const v of vertices) {
    if (!visited.has(v) && !cycleFound) {
      push("start-component", `Starting a fresh DFS from unvisited vertex ${v}.`, { activeVertex: v });
      if (dfs(v, -1)) break;
    }
  }

  if (!cycleFound) {
    push("no-cycle", "DFS completed on every component without finding a back edge — the graph is acyclic.", { isFinal: true });
  }

  return { operationLabel: "Detect Cycle", steps };
}

export const cycleDetectionOperation: OperationDef<CycleDetectionInput, CycleDetectionState> = {
  id: "detect-cycle",
  label: "Detect Cycle",
  description:
    "Run a DFS over the graph. In an undirected graph, a back edge to any visited vertex that isn't the immediate parent means a cycle. In a directed graph, a back edge to a vertex still on the current recursion stack means a cycle — a back edge to a vertex visited earlier but off the stack is fine.",
  run: runCycleDetection,
  complexity: {
    time: { single: "O(V + E) — each vertex and edge is examined once" },
    space: "O(V) for the visited set and recursion stack",
    notes: [
      "Undirected graphs only need to track the DFS parent to distinguish a real cycle from walking back along the same edge.",
      "Directed graphs need an explicit recursion-stack set, since a visited vertex off the current path is not a cycle.",
    ],
  },
  sourceByLanguage: {
    cpp: {
      code: `bool dfs(int u, int parent, vector<vector<int>>& adj, vector<bool>& visited, vector<bool>& onStack, bool directed) {
    visited[u] = true;
    if (directed) onStack[u] = true;
    for (int v : adj[u]) {
        if (!visited[v]) {
            if (dfs(v, u, adj, visited, onStack, directed)) return true;
        } else if (directed) {
            if (onStack[v]) return true;
        } else if (v != parent) {
            return true;
        }
    }
    if (directed) onStack[u] = false;
    return false;
}`,
      lineMap: { start: 1, "start-component": 1, visit: 2, "check-neighbor": 6, "back-edge-cycle": 8, backtrack: 13, "no-cycle": 14 },
    },
    python: {
      code: `def dfs(u, parent, adj, visited, on_stack, directed):
    visited[u] = True
    if directed:
        on_stack[u] = True
    for v in adj[u]:
        if not visited[v]:
            if dfs(v, u, adj, visited, on_stack, directed):
                return True
        elif directed:
            if on_stack[v]:
                return True
        elif v != parent:
            return True
    if directed:
        on_stack[u] = False
    return False`,
      lineMap: { start: 1, "start-component": 1, visit: 2, "check-neighbor": 7, "back-edge-cycle": 11, backtrack: 15, "no-cycle": 16 },
    },
    java: {
      code: `boolean dfs(int u, int parent, List<List<Integer>> adj, boolean[] visited, boolean[] onStack, boolean directed) {
    visited[u] = true;
    if (directed) onStack[u] = true;
    for (int v : adj.get(u)) {
        if (!visited[v]) {
            if (dfs(v, u, adj, visited, onStack, directed)) return true;
        } else if (directed) {
            if (onStack[v]) return true;
        } else if (v != parent) {
            return true;
        }
    }
    if (directed) onStack[u] = false;
    return false;
}`,
      lineMap: { start: 1, "start-component": 1, visit: 2, "check-neighbor": 6, "back-edge-cycle": 8, backtrack: 13, "no-cycle": 14 },
    },
    c: {
      code: `int dfs(int u, int parent, int adj[][MAX_V], int degree[], int visited[], int onStack[], int directed) {
    visited[u] = 1;
    if (directed) onStack[u] = 1;
    for (int i = 0; i < degree[u]; i++) {
        int v = adj[u][i];
        if (!visited[v]) {
            if (dfs(v, u, adj, degree, visited, onStack, directed)) return 1;
        } else if (directed) {
            if (onStack[v]) return 1;
        } else if (v != parent) {
            return 1;
        }
    }
    if (directed) onStack[u] = 0;
    return 0;
}`,
      lineMap: { start: 1, "start-component": 1, visit: 2, "check-neighbor": 7, "back-edge-cycle": 9, backtrack: 14, "no-cycle": 15 },
    },
  },
};
