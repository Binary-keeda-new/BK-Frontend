import type { LearnInfo } from "@/lib/engine/types";

export const kthSmallestLearnInfo: LearnInfo = {
  problemStatement: {
    description:
      "Given the root of a binary search tree and an integer k, return the kth smallest value stored in the tree (1-indexed, so k = 1 asks for the minimum).",
    constraints: [
      "1 <= k <= number of nodes",
      "1 <= number of nodes <= 2000",
      "-10^5 <= Node.value <= 10^5",
      "All node values are unique and satisfy the BST property.",
    ],
    example: {
      input: "root = [50, 30, 70, 20, 40, 60, 80, 10, 25] (level order), k = 4",
      output: "30",
      explanation: "In-order traversal visits the tree in ascending order: 10, 20, 25, 30, 40, 50, 60, 70, 80 — the 4th value visited is 30.",
    },
  },
  whatIsIt:
    "Finding the kth smallest value in a BST means finding the value that would be at position k if every value were listed in ascending order.",
  whyUseful:
    "It demonstrates one of the most useful BST properties: an in-order traversal (left, visit, right) always produces values in sorted order, for free — no separate sort needed.",
  howItWorks: [
    "Traverse in-order: recurse into the left subtree first, so every smaller value is visited before the current node.",
    "Visit the current node next, and increment a running counter — this is the position of this value among all values seen so far, in ascending order.",
    "If the counter equals k, record this node's value as the answer and stop recursing any further.",
    "Otherwise, recurse into the right subtree to continue visiting larger values in order.",
  ],
  limitations: ["Worst case is O(n) if k is close to n or the tree is skewed; an augmented BST that stores subtree sizes at each node can answer this in O(h) instead, at the cost of extra bookkeeping on every insert/delete."],
  diagram: `<svg viewBox="0 0 640 260" xmlns="http://www.w3.org/2000/svg" width="100%" style="max-width:640px">
  <text x="320" y="18" font-family="system-ui, sans-serif" font-size="12" fill="var(--text-secondary)" text-anchor="middle">In-order visit count reaches k = 4 at node 30</text>
  <line x1="320" y1="40" x2="200" y2="100" stroke="var(--accent-cyan)" stroke-width="2.5" />
  <line x1="320" y1="40" x2="440" y2="100" stroke="var(--border-subtle)" stroke-width="1.5" />
  <line x1="200" y1="100" x2="120" y2="160" stroke="var(--accent-cyan)" stroke-width="2.5" />
  <line x1="200" y1="100" x2="280" y2="160" stroke="var(--border-subtle)" stroke-width="1.5" />
  <line x1="440" y1="100" x2="380" y2="160" stroke="var(--border-subtle)" stroke-width="1.5" />
  <line x1="440" y1="100" x2="500" y2="160" stroke="var(--border-subtle)" stroke-width="1.5" />
  <line x1="120" y1="160" x2="90" y2="220" stroke="var(--accent-cyan)" stroke-width="2.5" />
  <line x1="120" y1="160" x2="150" y2="220" stroke="var(--accent-cyan)" stroke-width="2.5" />
  <circle cx="320" cy="40" r="18" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="320" y="40" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">50</text>
  <circle cx="200" cy="100" r="18" fill="var(--bg-panel)" stroke="var(--accent-green)" stroke-width="2.5" /><text x="200" y="100" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">30</text>
  <text x="232" y="90" font-family="system-ui, sans-serif" font-size="12" fill="var(--text-secondary)">#4 found</text>
  <circle cx="440" cy="100" r="18" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="440" y="100" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">70</text>
  <circle cx="120" cy="160" r="16" fill="var(--bg-panel)" stroke="var(--accent-cyan)" stroke-width="2.5" /><text x="120" y="160" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">20</text>
  <text x="150" y="150" font-family="system-ui, sans-serif" font-size="12" fill="var(--text-secondary)">#2</text>
  <circle cx="280" cy="160" r="16" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="280" y="160" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">40</text>
  <circle cx="380" cy="160" r="16" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="380" y="160" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">60</text>
  <circle cx="500" cy="160" r="16" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="500" y="160" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">80</text>
  <circle cx="90" cy="220" r="14" fill="var(--bg-panel)" stroke="var(--accent-cyan)" stroke-width="2.5" /><text x="90" y="220" font-size="11" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">10</text>
  <text x="90" y="243" font-family="system-ui, sans-serif" font-size="12" fill="var(--text-secondary)" text-anchor="middle">#1</text>
  <circle cx="150" cy="220" r="14" fill="var(--bg-panel)" stroke="var(--accent-cyan)" stroke-width="2.5" /><text x="150" y="220" font-size="11" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">25</text>
  <text x="150" y="243" font-family="system-ui, sans-serif" font-size="12" fill="var(--text-secondary)" text-anchor="middle">#3</text>
  <text x="320" y="248" font-family="system-ui, sans-serif" font-size="12" fill="var(--text-secondary)" text-anchor="middle">In-order so far: 10, 20, 25, 30 — stop here, k=4 reached</text>
</svg>`,
};
