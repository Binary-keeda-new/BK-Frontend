import type { LearnInfo } from "@/lib/engine/types";

export const lcaLearnInfo: LearnInfo = {
  whatIsIt:
    "The Lowest Common Ancestor (LCA) of two nodes is the deepest node that has both of them as descendants (a node counts as its own descendant).",
  whyUseful:
    "LCA queries show up in version-control merge-base computation, phylogenetic trees, and as a building block for computing distances between nodes in a tree.",
  howItWorks: [
    "In a general binary tree, finding the LCA requires recording the path to each node and comparing them.",
    "A BST's ordering gives a shortcut: starting at the root, if both targets are smaller, the LCA must be in the left subtree; if both are larger, it must be in the right subtree.",
    "The moment the targets split to different sides (or one equals the current node), that node IS the LCA — no path recording needed.",
  ],
  limitations: ["This BST-specific technique does not work on a general (non-BST) binary tree, which needs the more general path-comparison approach instead."],
};
