import type { LearnInfo } from "@/lib/engine/types";

export const bstLearnInfo: LearnInfo = {
  problemStatement: {
    description:
      "Implement Insert(value), Search(value), Delete(value), and the three classic traversals (Inorder, Preorder, Postorder) on a Binary Search Tree that keeps every node's left subtree smaller and its right subtree larger than the node itself. Insert and Search both walk from the root, making one left/right decision per level; Delete additionally handles the leaf, one-child, and two-child cases, splicing in the inorder successor whenever the deleted node has two children.",
    constraints: [
      "0 <= number of nodes <= 31 (kept small so the tree stays readable)",
      "-1000 <= value <= 1000",
      "All values in the tree are distinct — inserting a duplicate value is a no-op.",
      "Delete requires the target value to already be present in the tree; otherwise nothing changes.",
    ],
    example: {
      input: "tree built from [50, 30, 70, 20, 40, 60, 80]; Insert(45)",
      output: "45 attaches as the right child of 40",
      explanation: "Comparisons go 45 < 50 (left), 45 > 30 (right), 45 > 40 (right, slot empty) — so 45 becomes 40's new right child.",
    },
  },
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
  diagram:
    '<svg viewBox="0 0 560 240" xmlns="http://www.w3.org/2000/svg" width="100%" style="max-width:560px"><defs><marker id="arrow-bst" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 0 L 10 5 L 0 10 z" fill="var(--text-muted)" /></marker></defs><text x="10" y="18" font-family="system-ui, sans-serif" font-size="12" fill="var(--text-secondary)">Insert(45): 45 &lt; 50 → left, 45 &gt; 30 → right, 45 &gt; 40 → attach right</text><line x1="280" y1="40" x2="170" y2="100" stroke="var(--text-muted)" stroke-width="1.5"/><line x1="280" y1="40" x2="390" y2="100" stroke="var(--border-subtle)" stroke-width="1.5"/><line x1="170" y1="100" x2="110" y2="160" stroke="var(--border-subtle)" stroke-width="1.5"/><line x1="170" y1="100" x2="230" y2="160" stroke="var(--text-muted)" stroke-width="1.5"/><line x1="390" y1="100" x2="330" y2="160" stroke="var(--border-subtle)" stroke-width="1.5"/><line x1="390" y1="100" x2="450" y2="160" stroke="var(--border-subtle)" stroke-width="1.5"/><line x1="230" y1="160" x2="270" y2="215" stroke="var(--accent-cyan)" stroke-width="2" marker-end="url(#arrow-bst)"/><g font-family="system-ui, sans-serif" font-size="13" font-weight="600" fill="var(--text-primary)" text-anchor="middle"><circle cx="280" cy="40" r="22" fill="var(--bg-panel)" stroke="var(--text-muted)" stroke-width="2"/><text x="280" y="45">50</text><circle cx="170" cy="100" r="22" fill="var(--bg-panel)" stroke="var(--text-muted)" stroke-width="2"/><text x="170" y="105">30</text><circle cx="390" cy="100" r="22" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5"/><text x="390" y="105">70</text><circle cx="110" cy="160" r="22" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5"/><text x="110" y="165">20</text><circle cx="230" cy="160" r="22" fill="var(--bg-panel)" stroke="var(--text-muted)" stroke-width="2"/><text x="230" y="165">40</text><circle cx="330" cy="160" r="22" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5"/><text x="330" y="165">60</text><circle cx="450" cy="160" r="22" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5"/><text x="450" y="165">80</text><circle cx="270" cy="218" r="22" fill="var(--accent-cyan)" fill-opacity="0.15" stroke="var(--accent-cyan)" stroke-width="2"/><text x="270" y="223">45</text></g></svg>',
};
