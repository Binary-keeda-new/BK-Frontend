import type { LearnInfo } from "@/lib/engine/types";

export const treeHeightLearnInfo: LearnInfo = {
  whatIsIt:
    "The height of a tree is the number of edges on the longest path from the root down to a leaf. A single node (leaf) has height 0; an empty tree has height -1 by convention.",
  whyUseful:
    "Height bounds the worst-case cost of BST search/insert/delete (O(height)), and is the quantity a self-balancing tree like a Red-Black Tree works to keep at O(log n).",
  howItWorks: [
    "height(null) = -1.",
    "height(leaf) = 1 + max(height(null), height(null)) = 0.",
    "height(node) = 1 + max(height(left), height(right)) in general — a post-order computation, since a node needs both children's heights before it can compute its own.",
  ],
  limitations: ["This recursive version uses O(h) call-stack space; an iterative post-order traversal with an explicit stack avoids that if stack depth is a concern for very tall trees."],
};
