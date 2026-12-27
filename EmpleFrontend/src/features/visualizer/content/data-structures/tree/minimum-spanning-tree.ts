import type { TopicContent } from "@/features/visualizer/lib/content-types";
import { mstCode, buildMstTrace, type MstAlgorithm } from "@/features/visualizer/lib/mst-trace";

const DEFAULT_ALGO: MstAlgorithm = "kruskal";

const quizFor = () => [
  {
    question: "What problem does a Minimum Spanning Tree (MST) solve?",
    options: [
      "Connect every vertex of a weighted graph using a subset of edges with no cycles, such that the total edge weight is as small as possible",
      "Find the shortest path between two specific vertices",
      "Sort all the vertices by their degree",
      "Detect whether the graph contains a cycle at all",
    ],
    answerIndex: 0,
    explanation: "An MST is a tree (n-1 edges, no cycles) that touches all n vertices, chosen to minimize the sum of edge weights, there can be several different minimum spanning trees but if all edge weights are distinct, the MST is unique.",
  },
  {
    question: "Kruskal's algorithm processes edges in which order, and how does it decide whether to accept one?",
    options: [
      "Globally sorted by weight, ascending; an edge is accepted only if its two endpoints are currently in different Union-Find sets (otherwise it would form a cycle)",
      "In the order they appear in the input, accepting every edge",
      "Sorted by weight descending, accepting the heaviest safe edges first",
      "Randomly, until n-1 edges have been picked",
    ],
    answerIndex: 0,
    explanation: "Sorting globally and greedily accepting the next cheapest edge that doesn't close a cycle (checked via Union-Find) is exactly what guarantees Kruskal's produces a minimum spanning tree.",
  },
  {
    question: "Prim's algorithm grows the MST differently from Kruskal's. How?",
    options: [
      "It grows ONE tree outward from a single starting node, at each step adding the cheapest edge that connects a new node to the existing tree",
      "It also sorts all edges globally first, identically to Kruskal's",
      "It builds many small trees and merges them, identically to Kruskal's",
      "It ignores edge weights entirely and adds nodes in alphabetical order",
    ],
    answerIndex: 0,
    explanation: "Prim's maintains a single growing tree and a 'key' (cheapest known connecting edge) for every node not yet included, always picking the smallest key next, this is a localized, frontier-based approach rather than Kruskal's global sort.",
  },
  {
    question: "For the example graph in this visualizer, do Prim's and Kruskal's produce the same MST?",
    options: [
      "Yes, both find the identical set of 5 edges with total weight 17, since every edge weight is distinct, the MST is mathematically unique regardless of which algorithm finds it",
      "No, they always produce different trees",
      "They produce the same NODES but different edges",
      "Only Kruskal's produces a valid tree here",
    ],
    answerIndex: 0,
    explanation: "When all edge weights are distinct there is exactly one minimum spanning tree, both algorithms are guaranteed to find it, they just explore the graph in a different order to get there.",
  },
  {
    question: "Why does Kruskal's need a Union-Find (Disjoint Set) structure specifically?",
    options: [
      "To answer 'are these two nodes already connected?' in near O(1) time, which is exactly the cycle check needed before accepting each edge",
      "To sort the edges by weight",
      "To store the adjacency matrix",
      "Union-Find is optional and never actually needed",
    ],
    answerIndex: 0,
    explanation: "Without Union-Find, checking whether adding an edge creates a cycle would require a full traversal of the current forest for every edge, Union-Find's find()/union() make this check near-constant time.",
  },
];

const matchFor = () => [
  { id: "mst", term: "Minimum Spanning Tree", definition: "A cycle-free subset of edges connecting all vertices with minimum total weight" },
  { id: "kruskal", term: "Kruskal's Algorithm", definition: "Sort all edges globally, greedily accept the cheapest edge that doesn't form a cycle" },
  { id: "prim", term: "Prim's Algorithm", definition: "Grow one tree from a start node, always adding the cheapest edge that connects a new node" },
  { id: "unionfind", term: "Union-Find", definition: "A data structure answering 'same set?' queries in near O(1), used by Kruskal's cycle check" },
  { id: "key", term: "key[v] (Prim's)", definition: "The cheapest known edge weight connecting node v to the growing tree so far" },
];

export const minimumSpanningTreeContent: TopicContent = {
  fileName: { c: "mst.c", cpp: "mst.cpp", java: "Main.java", python: "mst.py" },
  code: {
    c: mstCode("c", DEFAULT_ALGO),
    cpp: mstCode("cpp", DEFAULT_ALGO),
    java: mstCode("java", DEFAULT_ALGO),
    python: mstCode("python", DEFAULT_ALGO),
  },
  pipeline: {
    c: buildMstTrace("c", DEFAULT_ALGO),
    cpp: buildMstTrace("cpp", DEFAULT_ALGO),
    java: buildMstTrace("java", DEFAULT_ALGO),
    python: buildMstTrace("python", DEFAULT_ALGO),
  },

  inputs: [
    {
      type: "select",
      key: "algo",
      label: "Algorithm",
      defaultValue: DEFAULT_ALGO,
      options: [
        { label: "Kruskal's Algorithm", value: "kruskal" },
        { label: "Prim's Algorithm", value: "prim" },
      ],
    },
  ],
  rebuild: (lang, values) => {
    const algo = (values.algo === "prim" ? "prim" : "kruskal") as MstAlgorithm;
    return { code: mstCode(lang, algo), pipeline: buildMstTrace(lang, algo) };
  },

  problemStatement:
    "Given a connected, weighted, undirected graph of 6 nodes (A-F) and 9 edges, find a Minimum Spanning Tree: a set of 5 edges (n-1, with no cycles) connecting all 6 nodes with the smallest possible total edge weight. Switch between Kruskal's (globally sorted edges + Union-Find) and Prim's (grow one tree from a start node) to see two different strategies reach the same answer.",

  quiz: { c: quizFor(), cpp: quizFor(), java: quizFor(), python: quizFor() },
  match: { c: matchFor(), cpp: matchFor(), java: matchFor(), python: matchFor() },

  complexity: {
    time: "O(E log E) (Kruskal's) / O(V^2) (this array-based Prim's)",
    space: "O(V + E)",
    explanation:
      "Kruskal's dominant cost is sorting all E edges, O(E log E); after that, E near-O(1) Union-Find operations (with path compression + union by rank, not shown in this simplified version) add only O(E * alpha(V)), which is effectively linear. Prim's, implemented here with a plain adjacency matrix and a linear scan to find the minimum key each round, costs O(V) per round for V rounds, O(V^2) total; using a binary heap instead brings this down to O(E log V), the standard optimized version.",
    proof:
      "Kruskal's: sorting E edges costs O(E log E). The main loop processes each edge once, each iteration doing O(alpha(V)) work for find()/union() (alpha is the inverse Ackermann function, effectively a small constant for any realistic V), so total: O(E log E) + O(E * alpha(V)) = O(E log E), since log E dominates.\n\n" +
      "Prim's (array/matrix version, as coded here): the outer loop runs V times (once per node added to the tree). Each iteration scans all V nodes to find the minimum key, O(V), and then scans all V nodes again to update keys, O(V). Total: V * (O(V) + O(V)) = O(V^2).\n\n" +
      "Both are correct for ANY connected weighted graph, the choice between them in practice depends on graph density: Kruskal's (with a good Union-Find) tends to win on sparse graphs (few edges), Prim's with a binary heap tends to win on dense graphs (many edges).\n\n" +
      "Space: O(V + E) for Kruskal's (the edge list plus the Union-Find arrays), O(V^2) for this adjacency-matrix version of Prim's (O(V + E) if an adjacency list is used instead).",
  },

  referenceTable: {
    c: {
      title: "Kruskal's vs Prim's",
      columns: ["Aspect", "Kruskal's", "Prim's"],
      rows: [
        ["Strategy", "Globally sort edges, greedily accept safe ones", "Grow one tree outward from a start node"],
        ["Key structure", "Union-Find (Disjoint Set)", "A 'key[]' array of cheapest known connecting edges"],
        ["Best for", "Sparse graphs (few edges)", "Dense graphs (many edges), with a heap"],
        ["Time (typical)", "O(E log E)", "O(E log V) with a binary heap, O(V^2) naive"],
      ],
    },
    cpp: {
      title: "Kruskal's vs Prim's",
      columns: ["Aspect", "Kruskal's", "Prim's"],
      rows: [
        ["Strategy", "Globally sort edges, greedily accept safe ones", "Grow one tree outward from a start node"],
        ["Key structure", "Union-Find (Disjoint Set)", "A 'key[]' array of cheapest known connecting edges"],
        ["Best for", "Sparse graphs (few edges)", "Dense graphs (many edges), with a heap"],
        ["Time (typical)", "O(E log E)", "O(E log V) with a binary heap, O(V^2) naive"],
      ],
    },
    java: {
      title: "Kruskal's vs Prim's",
      columns: ["Aspect", "Kruskal's", "Prim's"],
      rows: [
        ["Strategy", "Globally sort edges, greedily accept safe ones", "Grow one tree outward from a start node"],
        ["Key structure", "Union-Find (Disjoint Set)", "A 'key[]' array of cheapest known connecting edges"],
        ["Best for", "Sparse graphs (few edges)", "Dense graphs (many edges), with a heap"],
        ["Time (typical)", "O(E log E)", "O(E log V) with a binary heap, O(V^2) naive"],
      ],
    },
    python: {
      title: "Kruskal's vs Prim's",
      columns: ["Aspect", "Kruskal's", "Prim's"],
      rows: [
        ["Strategy", "Globally sort edges, greedily accept safe ones", "Grow one tree outward from a start node"],
        ["Key structure", "Union-Find (Disjoint Set)", "A 'key[]' array of cheapest known connecting edges"],
        ["Best for", "Sparse graphs (few edges)", "Dense graphs (many edges), with a heap"],
        ["Time (typical)", "O(E log E)", "O(E log V) with a binary heap, O(V^2) naive"],
      ],
    },
  },

  arrayLabel: "Graph",
};
