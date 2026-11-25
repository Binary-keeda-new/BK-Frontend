import type { LearnInfo } from "@/lib/engine/types";

export const balancedBstLearnInfo: LearnInfo = {
  problemStatement: {
    description:
      "Given the root of a binary tree, determine whether it is height-balanced: for every node, the heights of its left and right subtrees must differ by no more than 1. (This page's 'Build Balanced' mode covers the companion problem of constructing a height-balanced BST from a sorted array.)",
    constraints: [
      "0 <= number of nodes <= 2000",
      "-10^5 <= Node.value <= 10^5",
      "The tree may already be balanced, or skewed into a chain.",
      "An empty tree is considered balanced.",
    ],
    example: {
      input: "root = [1, null, 2, null, 3, null, 4, null, 5] (a right-leaning chain 1 → 2 → 3 → 4 → 5)",
      output: "false",
      explanation: "At node 3, the left subtree is empty (height -1) and the right subtree 4→5 has height 1 — a difference of 2, which exceeds 1, so the tree is not balanced.",
    },
  },
  whatIsIt:
    "A BST is height-balanced if, for every node, the heights of its left and right subtrees differ by at most 1. Balance is what keeps BST operations at O(log n) instead of degrading toward O(n).",
  whyUseful:
    "Plain BST inserts can produce a skewed, list-like shape (as the seed tree on this page demonstrates) — checking balance tells you when that's happened, and self-balancing structures like the Red-Black Tree exist specifically to prevent it automatically.",
  howItWorks: [
    "Check (mode 1): a post-order pass visits left, then right, then the current node, so every node's children's heights are known before checking that node.",
    "Check: at each node, compare |height(left) - height(right)|; if it exceeds 1, mark the tree unbalanced and short-circuit the rest of the traversal immediately — no need to keep checking.",
    "Check: otherwise, record the node's height as 1 + max(left height, right height) and continue bubbling up toward the root.",
    "Build (mode 2): given a sorted array, recursively pick the middle element of each [lo, hi] range as that subtree's root, then build the left half from [lo, mid-1] and the right half from [mid+1, hi].",
    "Build: because each recursive call roughly halves the range, the resulting tree has height O(log n) and is guaranteed balanced by construction — no checking pass is needed afterward.",
  ],
  limitations: ["Checking balance doesn't fix it — a Red-Black Tree or AVL tree maintains balance automatically through every insert/delete via rotations, rather than needing a separate check-and-rebuild pass."],
  diagram: `<svg viewBox="0 0 640 240" xmlns="http://www.w3.org/2000/svg" width="100%" style="max-width:640px">
  <text x="320" y="18" font-family="system-ui, sans-serif" font-size="12" fill="var(--text-secondary)" text-anchor="middle">Skewed chain 1 → 2 → 3 → 4 → 5: violation detected at node 3</text>
  <line x1="80" y1="50" x2="200" y2="90" stroke="var(--border-subtle)" stroke-width="1.5" />
  <line x1="200" y1="90" x2="320" y2="130" stroke="var(--accent-red)" stroke-width="2.5" />
  <line x1="320" y1="130" x2="440" y2="170" stroke="var(--accent-red)" stroke-width="2.5" />
  <line x1="440" y1="170" x2="560" y2="210" stroke="var(--border-subtle)" stroke-width="1.5" />
  <circle cx="80" cy="50" r="17" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="80" y="50" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">1</text>
  <circle cx="200" cy="90" r="17" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="200" y="90" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">2</text>
  <circle cx="320" cy="130" r="17" fill="var(--bg-panel)" stroke="var(--accent-red)" stroke-width="2.5" /><text x="320" y="130" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">3</text>
  <circle cx="440" cy="170" r="17" fill="var(--bg-panel)" stroke="var(--accent-red)" stroke-width="2.5" /><text x="440" y="170" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">4</text>
  <circle cx="560" cy="210" r="17" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="560" y="210" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">5</text>
  <text x="440" y="150" font-family="system-ui, sans-serif" font-size="12" fill="var(--text-secondary)" text-anchor="middle">h=1</text>
  <text x="560" y="190" font-family="system-ui, sans-serif" font-size="12" fill="var(--text-secondary)" text-anchor="middle">h=0</text>
  <text x="300" y="158" font-family="system-ui, sans-serif" font-size="12" fill="var(--accent-red)" text-anchor="end">left = empty (-1), right = 1 → |diff| = 2 &gt; 1</text>
</svg>`,
};
