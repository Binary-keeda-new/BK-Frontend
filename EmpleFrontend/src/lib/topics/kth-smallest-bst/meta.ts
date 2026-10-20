import type { LearnInfo } from "@/lib/engine/types";

export const kthSmallestLearnInfo: LearnInfo = {
  whatIsIt:
    "Finding the kth smallest value in a BST means finding the value that would be at position k if every value were listed in ascending order.",
  whyUseful:
    "It demonstrates one of the most useful BST properties: an in-order traversal (left, visit, right) always produces values in sorted order, for free — no separate sort needed.",
  howItWorks: [
    "Traverse in-order: recurse left, visit the current node, recurse right.",
    "Each visit increments a counter.",
    "When the counter reaches k, that node's value is the answer — the traversal can stop immediately (short-circuiting once found).",
  ],
  limitations: ["Worst case is O(n) if k is close to n or the tree is skewed; an augmented BST that stores subtree sizes at each node can answer this in O(h) instead, at the cost of extra bookkeeping on every insert/delete."],
};
