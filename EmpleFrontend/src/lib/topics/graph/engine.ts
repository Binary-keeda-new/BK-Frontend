import type { ExecutionStep, ExecutionTrace } from "@/lib/engine/types";
import type {
  GraphState,
  AddVertexInput,
  AddEdgeInput,
  RemoveEdgeInput,
  TraversalInput,
} from "./types";

interface StepOpts {
  visited?: number[];
  activeVertex?: number | null;
  frontier?: number[];
  order?: number[];
  highlightEdge?: [number, number] | null;
}

function step(
  vertices: number[],
  edges: [number, number][],
  directed: boolean,
  tag: string,
  explanation: string,
  opts: StepOpts = {},
  metrics?: Record<string, number>,
  isFinal = false
): ExecutionStep<GraphState> {
  return {
    state: {
      vertices: [...vertices],
      edges: edges.map((e) => [...e] as [number, number]),
      directed,
      visited: opts.visited ? [...opts.visited] : [],
      activeVertex: opts.activeVertex ?? null,
      frontier: opts.frontier ? [...opts.frontier] : [],
      order: opts.order ? [...opts.order] : [],
      highlightEdge: opts.highlightEdge ?? null,
    },
    tag,
    explanation,
    metrics,
    isFinal,
  };
}

function edgeMatches(edge: [number, number], from: number, to: number, directed: boolean): boolean {
  const [u, v] = edge;
  if (u === from && v === to) return true;
  if (!directed && u === to && v === from) return true;
  return false;
}

/** Build an adjacency list from the edge list. For an undirected graph each
 * edge contributes both directions. Neighbor lists are sorted ascending so
 * traversal order is deterministic. */
function buildAdjacency(
  vertices: number[],
  edges: [number, number][],
  directed: boolean
): Map<number, number[]> {
  const adj = new Map<number, number[]>();
  for (const v of vertices) adj.set(v, []);
  for (const [u, v] of edges) {
    adj.get(u)?.push(v);
    if (!directed) adj.get(v)?.push(u);
  }
  for (const v of vertices) adj.get(v)?.sort((a, b) => a - b);
  return adj;
}

export function runAddVertex(input: AddVertexInput): ExecutionTrace<GraphState> {
  const { vertices, edges, directed, newVertex } = input;
  const steps: ExecutionStep<GraphState>[] = [];

  steps.push(step(vertices, edges, directed, "start", `Checking whether vertex ${newVertex} already exists.`));

  if (vertices.includes(newVertex)) {
    steps.push(
      step(
        vertices,
        edges,
        directed,
        "error",
        `Vertex ${newVertex} already exists. Choose a different label.`,
        {},
        undefined,
        true
      )
    );
    return { operationLabel: "Add Vertex", steps };
  }

  const nextVertices = [...vertices, newVertex];
  steps.push(
    step(
      nextVertices,
      edges,
      directed,
      "done",
      `Vertex ${newVertex} added. The graph now has ${nextVertices.length} vertices.`,
      { activeVertex: newVertex },
      undefined,
      true
    )
  );
  return { operationLabel: "Add Vertex", steps };
}

export function runAddEdge(input: AddEdgeInput): ExecutionTrace<GraphState> {
  const { vertices, edges, directed, from, to } = input;
  const steps: ExecutionStep<GraphState>[] = [];
  const connector = directed ? "→" : "–";

  steps.push(
    step(vertices, edges, directed, "start", `Checking whether the edge ${from} ${connector} ${to} can be added.`)
  );

  if (!vertices.includes(from) || !vertices.includes(to)) {
    const missing = !vertices.includes(from) ? from : to;
    steps.push(
      step(
        vertices,
        edges,
        directed,
        "error",
        `Vertex ${missing} does not exist. Both endpoints must already be in the graph.`,
        {},
        undefined,
        true
      )
    );
    return { operationLabel: "Add Edge", steps };
  }

  if (from === to) {
    steps.push(
      step(
        vertices,
        edges,
        directed,
        "error",
        "Self-loops are not supported by this visualizer.",
        {},
        undefined,
        true
      )
    );
    return { operationLabel: "Add Edge", steps };
  }

  if (edges.some((e) => edgeMatches(e, from, to, directed))) {
    steps.push(
      step(
        vertices,
        edges,
        directed,
        "error",
        `Edge ${from} ${connector} ${to} already exists.`,
        {},
        undefined,
        true
      )
    );
    return { operationLabel: "Add Edge", steps };
  }

  const nextEdges: [number, number][] = [...edges, [from, to]];
  steps.push(
    step(
      vertices,
      nextEdges,
      directed,
      "done",
      `Edge ${from} ${connector} ${to} added.`,
      { highlightEdge: [from, to] },
      undefined,
      true
    )
  );
  return { operationLabel: "Add Edge", steps };
}

export function runRemoveEdge(input: RemoveEdgeInput): ExecutionTrace<GraphState> {
  const { vertices, edges, directed, from, to } = input;
  const steps: ExecutionStep<GraphState>[] = [];
  const connector = directed ? "→" : "–";

  steps.push(
    step(vertices, edges, directed, "start", `Looking for the edge ${from} ${connector} ${to}.`, {
      highlightEdge: [from, to],
    })
  );

  const idx = edges.findIndex((e) => edgeMatches(e, from, to, directed));
  if (idx === -1) {
    steps.push(
      step(
        vertices,
        edges,
        directed,
        "error",
        `Edge ${from} ${connector} ${to} does not exist. Nothing to remove.`,
        {},
        undefined,
        true
      )
    );
    return { operationLabel: "Remove Edge", steps };
  }

  const nextEdges = edges.filter((_, i) => i !== idx);
  steps.push(
    step(vertices, nextEdges, directed, "done", `Edge ${from} ${connector} ${to} removed.`, {}, undefined, true)
  );
  return { operationLabel: "Remove Edge", steps };
}

export function runBFS(input: TraversalInput): ExecutionTrace<GraphState> {
  const { vertices, edges, directed, start } = input;
  const steps: ExecutionStep<GraphState>[] = [];

  if (!vertices.includes(start)) {
    steps.push(
      step(vertices, edges, directed, "error", `Vertex ${start} is not in the graph.`, {}, undefined, true)
    );
    return { operationLabel: "BFS", steps };
  }

  const adj = buildAdjacency(vertices, edges, directed);
  const visited: number[] = [];
  const order: number[] = [];
  const queue: number[] = [start];
  const discovered = new Set<number>([start]);

  steps.push(
    step(vertices, edges, directed, "start", `Starting BFS from vertex ${start}. Enqueue it.`, {
      frontier: [...queue],
    })
  );

  while (queue.length > 0) {
    const v = queue.shift()!;
    visited.push(v);
    order.push(v);
    steps.push(
      step(
        vertices,
        edges,
        directed,
        "visit",
        `Dequeue ${v} and mark it visited. Visit order so far: [${order.join(", ")}].`,
        { frontier: [...queue], visited: [...visited], order: [...order], activeVertex: v }
      )
    );

    const neighbors = adj.get(v) ?? [];
    for (const n of neighbors) {
      if (!discovered.has(n)) {
        discovered.add(n);
        queue.push(n);
        steps.push(
          step(
            vertices,
            edges,
            directed,
            "enqueue",
            `Discovered neighbor ${n} of ${v}; enqueue it.`,
            {
              frontier: [...queue],
              visited: [...visited],
              order: [...order],
              activeVertex: v,
              highlightEdge: [v, n],
            }
          )
        );
      }
    }
  }

  steps.push(
    step(
      vertices,
      edges,
      directed,
      "done",
      `BFS complete. Visit order: [${order.join(", ")}].`,
      { visited: [...visited], order: [...order] },
      undefined,
      true
    )
  );
  return { operationLabel: "BFS", steps };
}

export function runDFS(input: TraversalInput): ExecutionTrace<GraphState> {
  const { vertices, edges, directed, start } = input;
  const steps: ExecutionStep<GraphState>[] = [];

  if (!vertices.includes(start)) {
    steps.push(
      step(vertices, edges, directed, "error", `Vertex ${start} is not in the graph.`, {}, undefined, true)
    );
    return { operationLabel: "DFS", steps };
  }

  const adj = buildAdjacency(vertices, edges, directed);
  const visited: number[] = [];
  const order: number[] = [];
  const stack: number[] = [start];

  steps.push(
    step(vertices, edges, directed, "start", `Starting DFS from vertex ${start}. Push it onto the stack.`, {
      frontier: [...stack],
    })
  );

  while (stack.length > 0) {
    const v = stack.pop()!;
    steps.push(
      step(vertices, edges, directed, "pop", `Pop ${v} from the top of the stack.`, {
        frontier: [...stack],
        visited: [...visited],
        order: [...order],
        activeVertex: v,
      })
    );

    if (visited.includes(v)) {
      steps.push(
        step(vertices, edges, directed, "skip-visited", `${v} was already visited; skip it.`, {
          frontier: [...stack],
          visited: [...visited],
          order: [...order],
          activeVertex: v,
        })
      );
      continue;
    }

    visited.push(v);
    order.push(v);
    steps.push(
      step(
        vertices,
        edges,
        directed,
        "visit",
        `Visit ${v} for the first time. Visit order so far: [${order.join(", ")}].`,
        { frontier: [...stack], visited: [...visited], order: [...order], activeVertex: v }
      )
    );

    const neighbors = [...(adj.get(v) ?? [])].reverse();
    for (const n of neighbors) {
      if (!visited.includes(n)) {
        stack.push(n);
        steps.push(
          step(
            vertices,
            edges,
            directed,
            "push",
            `Push unvisited neighbor ${n} of ${v} onto the stack.`,
            {
              frontier: [...stack],
              visited: [...visited],
              order: [...order],
              activeVertex: v,
              highlightEdge: [v, n],
            }
          )
        );
      }
    }
  }

  steps.push(
    step(
      vertices,
      edges,
      directed,
      "done",
      `DFS complete. Visit order: [${order.join(", ")}].`,
      { visited: [...visited], order: [...order] },
      undefined,
      true
    )
  );
  return { operationLabel: "DFS", steps };
}
