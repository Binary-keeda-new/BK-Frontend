import type { LearnInfo } from "@/lib/engine/types";

export const treeDiameterLearnInfo: LearnInfo = {
  whatIsIt:
    "The diameter of a tree is the number of edges on the longest path between any two nodes — that path does not have to pass through the root.",
  whyUseful:
    "It's a classic test of whether you can combine two recursive quantities (height, and a running best) in a single pass instead of recomputing one for every node — a pattern that shows up throughout tree and graph algorithms.",
  howItWorks: [
    "For any node, the longest path passing through it equals height(left subtree) + height(right subtree) + 2 (the two edges down to each side's deepest point).",
    "Compute this 'diameter through this node' value for every node during the same post-order pass that computes heights, keeping a running maximum.",
    "The final answer is that running maximum — it may be achieved far from the root.",
  ],
  limitations: ["A naive approach recomputes height separately for every node, costing O(n²); the single-pass version shown here is the efficient O(n) approach."],
};
