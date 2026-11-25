import type { LearnInfo } from "@/lib/engine/types";

export const lcaLearnInfo: LearnInfo = {
  problemStatement: {
    description:
      "Given the root of a binary search tree and the values of two existing nodes v1 and v2, find their lowest common ancestor: the deepest node in the tree that has both v1 and v2 as descendants (a node is considered a descendant of itself).",
    constraints: [
      "2 <= number of nodes <= 2000",
      "-10^5 <= Node.value <= 10^5",
      "All node values are unique, and the tree satisfies the BST property.",
      "v1 and v2 both exist in the tree and v1 != v2.",
    ],
    example: {
      input: "root = [50, 30, 70, 20, 40, 60, 80, 10, 25] (level order), v1 = 10, v2 = 25",
      output: "20",
      explanation: "From 50, both 10 and 25 are smaller, so go left to 30; both are still smaller, so go left to 20; there, 10 < 20 but 25 > 20 — they split, so 20 is the LCA.",
    },
  },
  whatIsIt:
    "The Lowest Common Ancestor (LCA) of two nodes is the deepest node that has both of them as descendants (a node counts as its own descendant).",
  whyUseful:
    "LCA queries show up in version-control merge-base computation, phylogenetic trees, and as a building block for computing distances between nodes in a tree.",
  howItWorks: [
    "In a general binary tree, finding the LCA requires recording the full path to each node and comparing them node by node.",
    "A BST's ordering gives a shortcut: start at the root and compare both target values against the current node's value.",
    "If both targets are smaller, the LCA must be in the left subtree, so move left; if both are larger, it must be in the right subtree, so move right.",
    "The moment the targets split to different sides (or one of them equals the current node), that node IS the LCA — descent stops immediately, with no path recording needed.",
  ],
  limitations: ["This BST-specific technique does not work on a general (non-BST) binary tree, which needs the more general path-comparison approach instead."],
  diagram: `<svg viewBox="0 0 640 260" xmlns="http://www.w3.org/2000/svg" width="100%" style="max-width:640px">
  <text x="320" y="18" font-family="system-ui, sans-serif" font-size="12" fill="var(--text-secondary)" text-anchor="middle">LCA(10, 25): descend 50 → 30 → 20, then split — 20 is the LCA</text>
  <line x1="320" y1="40" x2="200" y2="100" stroke="var(--accent-cyan)" stroke-width="2.5" />
  <line x1="320" y1="40" x2="440" y2="100" stroke="var(--border-subtle)" stroke-width="1.5" />
  <line x1="200" y1="100" x2="120" y2="160" stroke="var(--accent-cyan)" stroke-width="2.5" />
  <line x1="200" y1="100" x2="280" y2="160" stroke="var(--border-subtle)" stroke-width="1.5" />
  <line x1="440" y1="100" x2="380" y2="160" stroke="var(--border-subtle)" stroke-width="1.5" />
  <line x1="440" y1="100" x2="500" y2="160" stroke="var(--border-subtle)" stroke-width="1.5" />
  <line x1="120" y1="160" x2="90" y2="220" stroke="var(--accent-green)" stroke-width="2.5" />
  <line x1="120" y1="160" x2="150" y2="220" stroke="var(--accent-green)" stroke-width="2.5" />
  <circle cx="320" cy="40" r="18" fill="var(--bg-panel)" stroke="var(--accent-cyan)" stroke-width="2.5" /><text x="320" y="40" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">50</text>
  <circle cx="200" cy="100" r="18" fill="var(--bg-panel)" stroke="var(--accent-cyan)" stroke-width="2.5" /><text x="200" y="100" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">30</text>
  <circle cx="440" cy="100" r="18" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="440" y="100" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">70</text>
  <circle cx="120" cy="160" r="18" fill="var(--bg-panel)" stroke="var(--accent-green)" stroke-width="2.5" /><text x="120" y="160" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">20</text>
  <text x="152" y="150" font-family="system-ui, sans-serif" font-size="12" fill="var(--text-secondary)">LCA</text>
  <circle cx="280" cy="160" r="16" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="280" y="160" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">40</text>
  <circle cx="380" cy="160" r="16" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="380" y="160" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">60</text>
  <circle cx="500" cy="160" r="16" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="500" y="160" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">80</text>
  <circle cx="90" cy="220" r="14" fill="var(--bg-panel)" stroke="var(--accent-green)" stroke-width="2.5" /><text x="90" y="220" font-size="11" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">10</text>
  <circle cx="150" cy="220" r="14" fill="var(--bg-panel)" stroke="var(--accent-green)" stroke-width="2.5" /><text x="150" y="220" font-size="11" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">25</text>
</svg>`,
};
