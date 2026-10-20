import type { LearnInfo } from "@/lib/engine/types";

export const cycleDetectionLearnInfo: LearnInfo = {
  whatIsIt:
    "Cycle detection determines whether a graph contains a cycle — a path that starts and ends at the same vertex without reusing an edge.",
  whyUseful:
    "Detecting cycles is essential for things like deadlock detection in resource-allocation graphs, validating that a dependency graph (e.g. build steps, course prerequisites) has no circular dependency, and as a building block inside algorithms like Kruskal's MST and topological sort.",
  howItWorks: [
    "Run a DFS from every unvisited vertex (to cover disconnected components too).",
    "In an UNDIRECTED graph: track each DFS call's parent. A back edge to any already-visited vertex that ISN'T the immediate parent means a cycle — the edge back to the parent is just the reverse of the tree edge you came in on, not a real cycle.",
    "In a DIRECTED graph: track which vertices are currently on the active recursion stack. A back edge to a vertex visited earlier but no longer on the stack is harmless (it's a valid 'cross edge' or 'forward edge'); a back edge to a vertex STILL on the stack means you've looped back to an ancestor — a real cycle.",
  ],
  limitations: [
    "This implementation assumes a simple graph (no self-loops counted specially); a self-loop edge (u, u) would trivially be a cycle in either mode.",
  ],
};
