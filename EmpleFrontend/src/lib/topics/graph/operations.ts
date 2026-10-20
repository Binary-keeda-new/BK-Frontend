import type { OperationDef } from "@/lib/engine/types";
import type { GraphState, AddVertexInput, AddEdgeInput, RemoveEdgeInput, TraversalInput } from "./types";
import { runAddVertex, runAddEdge, runRemoveEdge, runBFS, runDFS } from "./engine";
import { addVertexCode, addEdgeCode, removeEdgeCode, bfsCode, dfsCode } from "./code";

type AnyInput = AddVertexInput | AddEdgeInput | RemoveEdgeInput | TraversalInput;

export const graphOperations: OperationDef<AnyInput, GraphState>[] = [
  {
    id: "add-vertex",
    label: "Add Vertex",
    description: "Add a new, isolated vertex to the graph. Rejected if the label is already in use.",
    run: (input) => runAddVertex(input as AddVertexInput),
    sourceByLanguage: addVertexCode,
    complexity: {
      time: { single: "O(V)" },
      space: "O(1)",
      notes: ["The existence check scans all current vertices; the actual insertion is O(1)."],
    },
  },
  {
    id: "add-edge",
    label: "Add Edge",
    description:
      "Connect two existing vertices with an edge. Rejected if either vertex doesn't exist, the edge would be a self-loop, or the edge already exists.",
    run: (input) => runAddEdge(input as AddEdgeInput),
    sourceByLanguage: addEdgeCode,
    complexity: {
      time: { single: "O(E)" },
      space: "O(1)",
      notes: ["Checking for a duplicate edge scans the existing edge list."],
    },
  },
  {
    id: "remove-edge",
    label: "Remove Edge",
    description: "Remove an existing edge between two vertices. Rejected if no such edge exists.",
    run: (input) => runRemoveEdge(input as RemoveEdgeInput),
    sourceByLanguage: removeEdgeCode,
    complexity: {
      time: { single: "O(E)" },
      space: "O(1)",
      notes: ["Finding the edge to remove scans the existing edge list."],
    },
  },
  {
    id: "bfs",
    label: "BFS",
    description:
      "Breadth-first search from a chosen start vertex, exploring level by level with a queue. Finds the shortest path (by edge count) to every reachable vertex.",
    run: (input) => runBFS(input as TraversalInput),
    sourceByLanguage: bfsCode,
    complexity: {
      time: { single: "O(V + E) with an adjacency list" },
      space: "O(V) for the visited set and queue",
      notes: [
        "O(V + E) assumes an adjacency list (C++, Python, Java here). The C implementation's adjacency matrix makes neighbor lookups O(V) per vertex, so its BFS is O(V²).",
      ],
    },
  },
  {
    id: "dfs",
    label: "DFS",
    description:
      "Depth-first search from a chosen start vertex, exploring as far as possible along each branch before backtracking, using an explicit stack (iterative, not recursive).",
    run: (input) => runDFS(input as TraversalInput),
    sourceByLanguage: dfsCode,
    complexity: {
      time: { single: "O(V + E) with an adjacency list" },
      space: "O(V) for the visited set and stack",
      notes: [
        "O(V + E) assumes an adjacency list. The C implementation's adjacency matrix makes its DFS O(V²) instead.",
      ],
    },
  },
];
