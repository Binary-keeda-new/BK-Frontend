import type { LearnInfo } from "@/lib/engine/types";

export const segmentTreeLearnInfo: LearnInfo = {
  problemStatement: {
    description:
      "You are given an integer array and must support two kinds of operations repeatedly: a range sum query over indices [l, r], and a point update that changes the value at a single index. Design a structure that answers both faster than re-scanning the array each time.",
    constraints: [
      "1 <= array.length <= 1000",
      "-1000 <= array[i] <= 1000",
      "0 <= l <= r <= array.length - 1 for every query",
      "0 <= index <= array.length - 1 for every update",
      "Any number of queries and updates may be interleaved after the tree is built.",
    ],
    example: {
      input: "array = [3, 1, 4, 1, 5, 9, 2, 6], query l = 1, r = 4",
      output: "11",
      explanation: "Sum of indices 1..4 is 1 + 4 + 1 + 5 = 11, read directly off the segment tree nodes that fully cover that range.",
    },
  },
  whatIsIt:
    "A segment tree is a binary tree built over an array where each node stores a summary (here, the sum) of a contiguous range. The root covers the whole array, and each node's two children split its range in half.",
  whyUseful:
    "It answers 'what is the sum of indices l..r?' in O(log n) and supports updating a single value in O(log n), instead of O(n) for a naive re-scan — a huge win when both queries and updates happen repeatedly on the same array.",
  howItWorks: [
    "Build: recursively split the array range in half until each leaf covers one index; each internal node's sum is the sum of its two children.",
    "Range query [l, r], case 1 — no overlap: a node entirely outside [l, r] contributes 0 and is skipped without recursing further.",
    "Range query [l, r], case 2 — full overlap: a node entirely inside [l, r] contributes its already-stored sum directly, so the query never needs to descend into that subtree.",
    "Range query [l, r], case 3 — partial overlap: the node recurses into both children and adds their results; this is the only case that costs extra work, and at most O(log n) nodes per level are ever partial.",
    "Point update: walk down to the leaf for the given index, overwrite it, then recompute every ancestor's sum on the way back up (leaf to root).",
  ],
  limitations: [
    "This visualizer implements range-SUM queries and point updates only — range-minimum, lazy propagation for range updates, and other variants follow the same tree shape but aren't shown here.",
    "Uses O(n) extra space for the tree itself, on top of the original array.",
  ],
  diagram: `<svg viewBox="0 0 640 260" xmlns="http://www.w3.org/2000/svg" width="100%" style="max-width:640px">
  <text x="320" y="18" font-family="system-ui, sans-serif" font-size="12" fill="var(--text-secondary)" text-anchor="middle">Query sum of [1, 4] on array [3, 1, 4, 1, 5, 9, 2, 6]</text>
  <line x1="320" y1="40" x2="160" y2="100" stroke="var(--accent-cyan)" stroke-width="2.5" />
  <line x1="320" y1="40" x2="480" y2="100" stroke="var(--accent-cyan)" stroke-width="2.5" />
  <line x1="160" y1="100" x2="80" y2="160" stroke="var(--accent-cyan)" stroke-width="2.5" />
  <line x1="160" y1="100" x2="240" y2="160" stroke="var(--border-subtle)" stroke-width="1.5" />
  <line x1="480" y1="100" x2="400" y2="160" stroke="var(--accent-cyan)" stroke-width="2.5" />
  <line x1="480" y1="100" x2="560" y2="160" stroke="var(--border-subtle)" stroke-width="1.5" />
  <line x1="80" y1="160" x2="40" y2="220" stroke="var(--border-subtle)" stroke-width="1.5" />
  <line x1="80" y1="160" x2="120" y2="220" stroke="var(--accent-green)" stroke-width="2.5" />
  <line x1="240" y1="160" x2="200" y2="220" stroke="var(--border-subtle)" stroke-width="1.5" />
  <line x1="240" y1="160" x2="280" y2="220" stroke="var(--border-subtle)" stroke-width="1.5" />
  <line x1="400" y1="160" x2="360" y2="220" stroke="var(--accent-green)" stroke-width="2.5" />
  <line x1="400" y1="160" x2="440" y2="220" stroke="var(--border-subtle)" stroke-width="1.5" />
  <line x1="560" y1="160" x2="520" y2="220" stroke="var(--border-subtle)" stroke-width="1.5" />
  <line x1="560" y1="160" x2="600" y2="220" stroke="var(--border-subtle)" stroke-width="1.5" />
  <g>
    <circle cx="320" cy="40" r="18" fill="var(--bg-panel)" stroke="var(--accent-cyan)" stroke-width="2.5" /><text x="320" y="40" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">31</text>
    <circle cx="160" cy="100" r="18" fill="var(--bg-panel)" stroke="var(--accent-cyan)" stroke-width="2.5" /><text x="160" y="100" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">9</text>
    <circle cx="480" cy="100" r="18" fill="var(--bg-panel)" stroke="var(--accent-cyan)" stroke-width="2.5" /><text x="480" y="100" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">22</text>
    <circle cx="80" cy="160" r="18" fill="var(--bg-panel)" stroke="var(--accent-cyan)" stroke-width="2.5" /><text x="80" y="160" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">4</text>
    <circle cx="240" cy="160" r="18" fill="var(--bg-panel)" stroke="var(--accent-green)" stroke-width="2.5" /><text x="240" y="160" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">5</text>
    <circle cx="400" cy="160" r="18" fill="var(--bg-panel)" stroke="var(--accent-cyan)" stroke-width="2.5" /><text x="400" y="160" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">14</text>
    <circle cx="560" cy="160" r="18" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="560" y="160" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">8</text>
    <circle cx="40" cy="220" r="16" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="40" y="220" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">3</text>
    <circle cx="120" cy="220" r="16" fill="var(--bg-panel)" stroke="var(--accent-green)" stroke-width="2.5" /><text x="120" y="220" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">1</text>
    <circle cx="200" cy="220" r="16" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="200" y="220" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">4</text>
    <circle cx="280" cy="220" r="16" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="280" y="220" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">1</text>
    <circle cx="360" cy="220" r="16" fill="var(--bg-panel)" stroke="var(--accent-green)" stroke-width="2.5" /><text x="360" y="220" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">5</text>
    <circle cx="440" cy="220" r="16" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="440" y="220" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">9</text>
    <circle cx="520" cy="220" r="16" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="520" y="220" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">2</text>
    <circle cx="600" cy="220" r="16" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="600" y="220" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">6</text>
  </g>
  <text x="320" y="248" font-family="system-ui, sans-serif" font-size="12" fill="var(--text-secondary)" text-anchor="middle">cyan = partial overlap (recurse) · green = full match (use sum directly, index 1 &amp; node [2,3] &amp; index 4) · plain = skipped</text>
</svg>`,
};
