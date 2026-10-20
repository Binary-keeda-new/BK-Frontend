import type { LearnInfo } from "@/lib/engine/types";

export const balancedBstLearnInfo: LearnInfo = {
  whatIsIt:
    "A BST is height-balanced if, for every node, the heights of its left and right subtrees differ by at most 1. Balance is what keeps BST operations at O(log n) instead of degrading toward O(n).",
  whyUseful:
    "Plain BST inserts can produce a skewed, list-like shape (as the seed tree on this page demonstrates) — checking balance tells you when that's happened, and self-balancing structures like the Red-Black Tree exist specifically to prevent it automatically.",
  howItWorks: [
    "Check: a post-order pass computes each subtree's height while checking the balance condition, short-circuiting the moment a violation is found.",
    "Build: given a sorted array, recursively make the middle element of each range the subtree root — this guarantees O(log n) height by construction, since each recursive call halves the range.",
  ],
  limitations: ["Checking balance doesn't fix it — a Red-Black Tree or AVL tree maintains balance automatically through every insert/delete via rotations, rather than needing a separate check-and-rebuild pass."],
};
