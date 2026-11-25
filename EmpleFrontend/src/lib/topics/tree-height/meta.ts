import type { LearnInfo } from "@/lib/engine/types";

export const treeHeightLearnInfo: LearnInfo = {
  problemStatement: {
    description:
      "Given the root of a binary tree, compute its height: the number of edges on the longest path from the root down to any leaf. By convention, the height of an empty tree is -1 and the height of a single leaf node is 0.",
    constraints: [
      "0 <= number of nodes <= 2000",
      "-10^5 <= Node.value <= 10^5",
      "The tree may be balanced or skewed to one side.",
      "An empty tree (null root) is a valid input.",
    ],
    example: {
      input: "root = [50, 30, 70, 20, 40, 60, 80, 10, 25] (level order)",
      output: "3",
      explanation: "The longest root-to-leaf path is 50 → 30 → 20 → 10 (or → 25), which has 3 edges.",
    },
  },
  whatIsIt:
    "The height of a tree is the number of edges on the longest path from the root down to a leaf. A single node (leaf) has height 0; an empty tree has height -1 by convention.",
  whyUseful:
    "Height bounds the worst-case cost of BST search/insert/delete (O(height)), and is the quantity a self-balancing tree like a Red-Black Tree works to keep at O(log n).",
  howItWorks: [
    "Base case: height(null) = -1, so a missing child never counts as an extra level.",
    "Recurse into the left subtree first, then the right subtree — both must finish before the current node can compute anything (post-order).",
    "A leaf has no children, so height(leaf) = 1 + max(-1, -1) = 0.",
    "Every other node computes height(node) = 1 + max(height(left), height(right)); this bubbles up from the leaves to the root, so the root's height is known only after every node below it has been visited.",
  ],
  limitations: ["This recursive version uses O(h) call-stack space; an iterative post-order traversal with an explicit stack avoids that if stack depth is a concern for very tall trees."],
  diagram: `<svg viewBox="0 0 640 260" xmlns="http://www.w3.org/2000/svg" width="100%" style="max-width:640px">
  <text x="320" y="18" font-family="system-ui, sans-serif" font-size="12" fill="var(--text-secondary)" text-anchor="middle">Longest root-to-leaf path: 50 → 30 → 20 → 10 (height 3)</text>
  <line x1="320" y1="40" x2="200" y2="100" stroke="var(--accent-cyan)" stroke-width="2.5" />
  <line x1="320" y1="40" x2="440" y2="100" stroke="var(--border-subtle)" stroke-width="1.5" />
  <line x1="200" y1="100" x2="120" y2="160" stroke="var(--accent-cyan)" stroke-width="2.5" />
  <line x1="200" y1="100" x2="280" y2="160" stroke="var(--border-subtle)" stroke-width="1.5" />
  <line x1="440" y1="100" x2="380" y2="160" stroke="var(--border-subtle)" stroke-width="1.5" />
  <line x1="440" y1="100" x2="500" y2="160" stroke="var(--border-subtle)" stroke-width="1.5" />
  <line x1="120" y1="160" x2="90" y2="220" stroke="var(--accent-cyan)" stroke-width="2.5" />
  <line x1="120" y1="160" x2="150" y2="220" stroke="var(--border-subtle)" stroke-width="1.5" />
  <circle cx="320" cy="40" r="18" fill="var(--bg-panel)" stroke="var(--accent-cyan)" stroke-width="2.5" /><text x="320" y="40" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">50</text>
  <text x="352" y="30" font-family="system-ui, sans-serif" font-size="12" fill="var(--text-secondary)">h=3</text>
  <circle cx="200" cy="100" r="18" fill="var(--bg-panel)" stroke="var(--accent-cyan)" stroke-width="2.5" /><text x="200" y="100" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">30</text>
  <text x="232" y="90" font-family="system-ui, sans-serif" font-size="12" fill="var(--text-secondary)">h=2</text>
  <circle cx="440" cy="100" r="18" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="440" y="100" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">70</text>
  <text x="472" y="90" font-family="system-ui, sans-serif" font-size="12" fill="var(--text-secondary)">h=1</text>
  <circle cx="120" cy="160" r="16" fill="var(--bg-panel)" stroke="var(--accent-cyan)" stroke-width="2.5" /><text x="120" y="160" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">20</text>
  <text x="150" y="150" font-family="system-ui, sans-serif" font-size="12" fill="var(--text-secondary)">h=1</text>
  <circle cx="280" cy="160" r="16" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="280" y="160" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">40</text>
  <text x="280" y="186" font-family="system-ui, sans-serif" font-size="12" fill="var(--text-secondary)" text-anchor="middle">h=0</text>
  <circle cx="380" cy="160" r="16" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="380" y="160" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">60</text>
  <text x="380" y="186" font-family="system-ui, sans-serif" font-size="12" fill="var(--text-secondary)" text-anchor="middle">h=0</text>
  <circle cx="500" cy="160" r="16" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="500" y="160" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">80</text>
  <text x="500" y="186" font-family="system-ui, sans-serif" font-size="12" fill="var(--text-secondary)" text-anchor="middle">h=0</text>
  <circle cx="90" cy="220" r="14" fill="var(--bg-panel)" stroke="var(--accent-cyan)" stroke-width="2.5" /><text x="90" y="220" font-size="11" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">10</text>
  <text x="90" y="243" font-family="system-ui, sans-serif" font-size="12" fill="var(--text-secondary)" text-anchor="middle">h=0</text>
  <circle cx="150" cy="220" r="14" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="150" y="220" font-size="11" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">25</text>
  <text x="150" y="243" font-family="system-ui, sans-serif" font-size="12" fill="var(--text-secondary)" text-anchor="middle">h=0</text>
</svg>`,
};
