import type { LearnInfo } from "@/lib/engine/types";

export const bstLearnInfo: LearnInfo = {
  whatIsIt:
    "A Binary Search Tree keeps every node's left subtree smaller and its right subtree larger than the node itself. That single invariant, applied recursively, makes the whole tree searchable by repeated halving.",
  whyUseful:
    "Unlike a sorted array, a BST supports fast insert and delete (no shifting) while still keeping search close to O(log n) — as long as the tree stays reasonably balanced.",
  howItWorks: [
    "Insert: compare the new value against each node starting at the root, going left if smaller or right if larger, until an empty spot is found.",
    "Search: the same left/right comparison, stopping early if the value is found.",
    "Delete: a leaf is removed directly; a node with one child is replaced by that child; a node with two children is replaced by its inorder successor (the smallest value in its right subtree), which is then removed from its original spot.",
    "Duplicate-key policy: inserting a value already present in the tree is a no-op — it is simply discarded, leaving the tree unchanged.",
    "Inorder traversal visits left → node → right, which yields every value in sorted order. Preorder visits node → left → right. Postorder visits left → right → node.",
  ],
  limitations: [
    "With no rebalancing, inserting already-sorted data degrades the tree into a straight line, making every operation O(n) — exactly the problem a Red-Black Tree is designed to prevent.",
  ],
};
