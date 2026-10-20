import type { LearnInfo } from "@/lib/engine/types";

export const mstLearnInfo: LearnInfo = {
  whatIsIt:
    "A minimum spanning tree (MST) connects every vertex of a weighted undirected graph using the smallest possible total edge weight, with no cycles.",
  whyUseful:
    "MSTs solve 'connect everything as cheaply as possible' problems directly — laying network cable, road, or pipeline infrastructure between locations at minimum cost.",
  howItWorks: [
    "Prim's algorithm (vertex-greedy): start from one vertex and grow a tree outward, always adding the cheapest edge that connects the current tree to a vertex not yet in it.",
    "Kruskal's algorithm (edge-greedy): sort every edge by weight, then greedily add each one — unless its two endpoints are already connected (which would create a cycle), checked efficiently with a Union-Find (Disjoint Set) structure using path compression and union-by-rank.",
    "Both algorithms are greedy, operate completely differently, yet always produce a spanning tree of the SAME minimum total weight (though the specific edges chosen can differ if there are weight ties).",
  ],
  limitations: ["Both assume the graph is connected — if it isn't, you get a minimum spanning FOREST (one tree per component) instead of a single tree."],
};
