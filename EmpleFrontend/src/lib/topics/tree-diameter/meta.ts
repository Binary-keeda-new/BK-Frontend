import type { LearnInfo } from "@/lib/engine/types";

export const treeDiameterLearnInfo: LearnInfo = {
  problemStatement: {
    description:
      "Given the root of a binary tree, compute its diameter: the number of edges on the longest path between any two nodes in the tree. The path may or may not pass through the root, and it does not have to end at a leaf.",
    constraints: [
      "0 <= number of nodes <= 2000",
      "-10^5 <= Node.value <= 10^5",
      "The tree may be balanced or skewed to one side.",
      "An empty tree has diameter 0.",
    ],
    example: {
      input: "root = [50, 30, 70, 20, 40, 60, 80, 10, 25] (level order)",
      output: "5",
      explanation: "The longest path is 10 → 20 → 30 → 50 → 70 → 60 (or swapping in 25 for 10, or 80 for 60) — 5 edges, passing through the root 50.",
    },
  },
  whatIsIt:
    "The diameter of a tree is the number of edges on the longest path between any two nodes — that path does not have to pass through the root.",
  whyUseful:
    "It's a classic test of whether you can combine two recursive quantities (height, and a running best) in a single pass instead of recomputing one for every node — a pattern that shows up throughout tree and graph algorithms.",
  howItWorks: [
    "Recurse to the left and right children first (post-order) so each child's height is known before the current node is processed.",
    "For any node, the longest path passing through it equals height(left subtree) + height(right subtree) + 2 (the two edges down to each side's deepest point).",
    "Compute this 'diameter through this node' value for every node during the same post-order pass that computes heights, keeping a running maximum as values bubble up.",
    "The final answer is that running maximum — it may be achieved far from the root, at whichever node happens to have the two deepest subtrees.",
  ],
  limitations: ["A naive approach recomputes height separately for every node, costing O(n²); the single-pass version shown here is the efficient O(n) approach."],
  diagram: `<svg viewBox="0 0 640 260" xmlns="http://www.w3.org/2000/svg" width="100%" style="max-width:640px">
  <text x="320" y="18" font-family="system-ui, sans-serif" font-size="12" fill="var(--text-secondary)" text-anchor="middle">Diameter = 5: longest path 10 → 20 → 30 → 50 → 70 → 60</text>
  <line x1="320" y1="40" x2="200" y2="100" stroke="var(--accent-pink)" stroke-width="2.5" />
  <line x1="320" y1="40" x2="440" y2="100" stroke="var(--accent-pink)" stroke-width="2.5" />
  <line x1="200" y1="100" x2="120" y2="160" stroke="var(--accent-pink)" stroke-width="2.5" />
  <line x1="200" y1="100" x2="280" y2="160" stroke="var(--border-subtle)" stroke-width="1.5" />
  <line x1="440" y1="100" x2="380" y2="160" stroke="var(--accent-pink)" stroke-width="2.5" />
  <line x1="440" y1="100" x2="500" y2="160" stroke="var(--border-subtle)" stroke-width="1.5" />
  <line x1="120" y1="160" x2="90" y2="220" stroke="var(--accent-pink)" stroke-width="2.5" />
  <line x1="120" y1="160" x2="150" y2="220" stroke="var(--border-subtle)" stroke-width="1.5" />
  <circle cx="320" cy="40" r="18" fill="var(--bg-panel)" stroke="var(--accent-cyan)" stroke-width="2.5" /><text x="320" y="40" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">50</text>
  <text x="352" y="30" font-family="system-ui, sans-serif" font-size="12" fill="var(--text-secondary)">through</text>
  <circle cx="200" cy="100" r="18" fill="var(--bg-panel)" stroke="var(--accent-pink)" stroke-width="2.5" /><text x="200" y="100" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">30</text>
  <circle cx="440" cy="100" r="18" fill="var(--bg-panel)" stroke="var(--accent-pink)" stroke-width="2.5" /><text x="440" y="100" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">70</text>
  <circle cx="120" cy="160" r="16" fill="var(--bg-panel)" stroke="var(--accent-pink)" stroke-width="2.5" /><text x="120" y="160" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">20</text>
  <circle cx="280" cy="160" r="16" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="280" y="160" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">40</text>
  <circle cx="380" cy="160" r="16" fill="var(--bg-panel)" stroke="var(--accent-pink)" stroke-width="2.5" /><text x="380" y="160" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">60</text>
  <circle cx="500" cy="160" r="16" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="500" y="160" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">80</text>
  <circle cx="90" cy="220" r="14" fill="var(--bg-panel)" stroke="var(--accent-pink)" stroke-width="2.5" /><text x="90" y="220" font-size="11" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">10</text>
  <circle cx="150" cy="220" r="14" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="150" y="220" font-size="11" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">25</text>
  <text x="320" y="248" font-family="system-ui, sans-serif" font-size="12" fill="var(--text-secondary)" text-anchor="middle">height(left=30)=2 + height(right=70)=1 + 2 = 5, the best diameter found</text>
</svg>`,
};
