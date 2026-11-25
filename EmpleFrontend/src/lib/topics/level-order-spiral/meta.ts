import type { LearnInfo } from "@/lib/engine/types";

export const spiralLearnInfo: LearnInfo = {
  problemStatement: {
    description:
      "You are given the root of a binary tree. Return its node values arranged in zigzag (spiral) level order: traverse the first level left to right, the second level right to left, alternating direction on every subsequent level.",
    constraints: [
      "0 <= number of nodes <= 2000",
      "-10^5 <= Node.value <= 10^5",
      "The tree may be any shape — complete, skewed, or empty.",
      "An empty tree produces an empty output list.",
    ],
    example: {
      input: "root = [50, 30, 70, 20, 40, 60, 80, 10, 25] (level order)",
      output: "[50, 70, 30, 20, 40, 60, 80, 25, 10]",
      explanation: "Level 0 goes left-to-right (50), level 1 goes right-to-left (70, 30), level 2 goes left-to-right (20, 40, 60, 80), level 3 goes right-to-left (25, 10).",
    },
  },
  whatIsIt:
    "A spiral (or zigzag) level-order traversal visits a tree level by level like normal BFS, but alternates direction each level: left-to-right, then right-to-left, then left-to-right again.",
  whyUseful:
    "It's a direct test of whether you really understand BFS mechanics, since the 'trick' (two stacks instead of one queue) only works because of how stacks reverse order compared to queues.",
  howItWorks: [
    "Stack 1 starts with just the root.",
    "Pop everything from stack 1 (outputting each node), pushing each one's children onto stack 2 in left-then-right order — this makes stack 2 pop them back out right-to-left.",
    "Pop everything from stack 2 (outputting each node), pushing each one's children onto stack 1 in right-then-left order — restoring left-to-right for the level after that.",
    "Repeat until both stacks are empty.",
  ],
  limitations: ["This models a binary tree only; adapting it to an n-ary tree requires tracking each node's full child list rather than just left/right."],
  diagram: `<svg viewBox="0 0 640 260" xmlns="http://www.w3.org/2000/svg" width="100%" style="max-width:640px">
  <text x="320" y="18" font-family="system-ui, sans-serif" font-size="12" fill="var(--text-secondary)" text-anchor="middle">Level 1 traverses right-to-left: 70 first, then 30</text>
  <line x1="320" y1="40" x2="200" y2="100" stroke="var(--border-subtle)" stroke-width="1.5" />
  <line x1="320" y1="40" x2="440" y2="100" stroke="var(--border-subtle)" stroke-width="1.5" />
  <line x1="200" y1="100" x2="120" y2="160" stroke="var(--border-subtle)" stroke-width="1.5" />
  <line x1="200" y1="100" x2="280" y2="160" stroke="var(--border-subtle)" stroke-width="1.5" />
  <line x1="440" y1="100" x2="380" y2="160" stroke="var(--border-subtle)" stroke-width="1.5" />
  <line x1="440" y1="100" x2="500" y2="160" stroke="var(--border-subtle)" stroke-width="1.5" />
  <line x1="120" y1="160" x2="90" y2="220" stroke="var(--border-subtle)" stroke-width="1.5" />
  <line x1="120" y1="160" x2="150" y2="220" stroke="var(--border-subtle)" stroke-width="1.5" />
  <path d="M 435 85 Q 320 65 205 85" fill="none" stroke="var(--accent-pink)" stroke-width="2" marker-end="url(#spiralArrow)" />
  <defs>
    <marker id="spiralArrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 0 L 10 5 L 0 10 z" fill="var(--accent-pink)" />
    </marker>
  </defs>
  <circle cx="320" cy="40" r="18" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="320" y="40" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">50</text>
  <circle cx="200" cy="100" r="18" fill="var(--bg-panel)" stroke="var(--accent-pink)" stroke-width="2.5" /><text x="200" y="100" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">30</text>
  <text x="200" y="128" font-family="system-ui, sans-serif" font-size="12" fill="var(--text-secondary)" text-anchor="middle">2nd</text>
  <circle cx="440" cy="100" r="18" fill="var(--bg-panel)" stroke="var(--accent-pink)" stroke-width="2.5" /><text x="440" y="100" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">70</text>
  <text x="440" y="128" font-family="system-ui, sans-serif" font-size="12" fill="var(--text-secondary)" text-anchor="middle">1st</text>
  <circle cx="120" cy="160" r="16" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="120" y="160" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">20</text>
  <circle cx="280" cy="160" r="16" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="280" y="160" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">40</text>
  <circle cx="380" cy="160" r="16" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="380" y="160" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">60</text>
  <circle cx="500" cy="160" r="16" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="500" y="160" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">80</text>
  <circle cx="90" cy="220" r="14" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="90" y="220" font-size="11" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">10</text>
  <circle cx="150" cy="220" r="14" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="150" y="220" font-size="11" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">25</text>
  <text x="320" y="248" font-family="system-ui, sans-serif" font-size="12" fill="var(--text-secondary)" text-anchor="middle">Full spiral order: 50, 70, 30, 20, 40, 60, 80, 25, 10</text>
</svg>`,
};
