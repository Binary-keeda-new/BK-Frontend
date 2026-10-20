import type { LearnInfo } from "@/lib/engine/types";

export const segmentTreeLearnInfo: LearnInfo = {
  whatIsIt:
    "A segment tree is a binary tree built over an array where each node stores a summary (here, the sum) of a contiguous range. The root covers the whole array, and each node's two children split its range in half.",
  whyUseful:
    "It answers 'what is the sum of indices l..r?' in O(log n) and supports updating a single value in O(log n), instead of O(n) for a naive re-scan — a huge win when both queries and updates happen repeatedly on the same array.",
  howItWorks: [
    "Build: recursively split the array range in half until each leaf covers one index; each internal node's sum is the sum of its two children.",
    "Range query [l, r]: recurse from the root. A node entirely outside [l, r] contributes 0 and is skipped. A node entirely inside [l, r] contributes its stored sum directly — no need to look deeper. A node that partially overlaps must recurse into both children.",
    "Point update: walk down to the leaf for the given index, update it, then recompute every ancestor's sum on the way back up (leaf to root).",
  ],
  limitations: [
    "This visualizer implements range-SUM queries and point updates only — range-minimum, lazy propagation for range updates, and other variants follow the same tree shape but aren't shown here.",
    "Uses O(n) extra space for the tree itself, on top of the original array.",
  ],
};
