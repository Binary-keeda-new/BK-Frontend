import type { LearnInfo } from "@/lib/engine/types";

export const medianLearnInfo: LearnInfo = {
  problemStatement: {
    description:
      "Given two arrays that are each already sorted in ascending order, find the median value of all elements from both arrays combined — as if they had been merged into one sorted array. The arrays may have different lengths, and at least one must be non-empty.",
    constraints: [
      "Both array1 and array2 must already be sorted in ascending order (the visualizer validates this and reports an error otherwise).",
      "At least one of the two arrays must contain at least one element — both being empty is rejected.",
      "Elements are parsed as plain numbers from a comma-separated list; the randomizer uses short arrays (2-4 elements) with integer values between 1 and 50.",
      "If the combined length is even, the median is the average of the two middle values; if odd, it's the single middle value.",
    ],
    example: {
      input: "array1 = [1, 3], array2 = [2]",
      output: "2",
      explanation: "Merging gives [1, 2, 3] — 3 elements total (odd), so the median is the single middle value, 2.",
    },
  },
  whatIsIt:
    "Given two already-sorted arrays, find the median of all their elements combined — without necessarily merging them into one explicit array.",
  whyUseful:
    "It's a classic interview question precisely because the \"obvious\" solution (merge, then index into the middle) is easy to understand but not optimal, and the optimal solution (binary search on the partition point) is a genuinely clever technique worth knowing exists.",
  howItWorks: [
    "Set up two pointers, i and j, starting at index 0 of array1 and array2 respectively.",
    "Repeatedly compare the fronts, array1[i] and array2[j]; append whichever is smaller (array1[i] on ties) to a merged list, and advance that array's pointer — the same move Merge Sort's merge step makes.",
    "Once one array is fully consumed, append the remaining tail of the other array as-is — no more comparisons are needed.",
    "The merged array is now the full sorted combination of both inputs, built in O(m + n) time.",
    "Read off the median: the middle element if the merged length is odd, or the average of the two middle elements if it's even.",
  ],
  limitations: [
    "This merge-based approach is O(m + n) time and O(m + n) extra space — correct and easy to follow, but not optimal.",
    "The textbook-optimal solution achieves O(log(min(m, n))) time and O(1) extra space by binary-searching for the correct partition directly, never merging at all — a significantly trickier technique not shown in this visualizer.",
  ],
  diagram: `<svg viewBox="0 0 640 200" xmlns="http://www.w3.org/2000/svg" width="100%" style="max-width:640px">
  <defs>
    <marker id="arrow-median" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 0 L 10 5 L 0 10 z" fill="var(--text-muted)" />
    </marker>
  </defs>
  <text x="16" y="20" font-family="system-ui, sans-serif" font-size="12" fill="var(--text-secondary)">array1 = [1, 3], array2 = [2] — merge, then read the middle</text>
  <text x="16" y="48" font-family="system-ui, sans-serif" font-size="12" fill="var(--text-secondary)">Array 1</text>
  <g font-family="monospace" font-size="13" text-anchor="middle" dominant-baseline="middle">
    <rect x="140" y="30" width="40" height="36" rx="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="160" y="49" fill="var(--text-primary)">1</text>
    <rect x="190" y="30" width="40" height="36" rx="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="210" y="49" fill="var(--text-primary)">3</text>
  </g>
  <text x="16" y="98" font-family="system-ui, sans-serif" font-size="12" fill="var(--text-secondary)">Array 2</text>
  <g font-family="monospace" font-size="13" text-anchor="middle" dominant-baseline="middle">
    <rect x="140" y="80" width="40" height="36" rx="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="160" y="99" fill="var(--text-primary)">2</text>
  </g>
  <line x1="160" y1="66" x2="160" y2="140" stroke="var(--text-muted)" stroke-width="1.5" marker-end="url(#arrow-median)" />
  <line x1="210" y1="66" x2="260" y2="140" stroke="var(--text-muted)" stroke-width="1.5" marker-end="url(#arrow-median)" />
  <line x1="160" y1="116" x2="210" y2="140" stroke="var(--text-muted)" stroke-width="1.5" marker-end="url(#arrow-median)" />
  <text x="16" y="178" font-family="system-ui, sans-serif" font-size="12" fill="var(--text-secondary)">Merged</text>
  <g font-family="monospace" font-size="13" text-anchor="middle" dominant-baseline="middle">
    <rect x="140" y="150" width="40" height="36" rx="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="160" y="169" fill="var(--text-primary)">1</text>
    <rect x="190" y="150" width="40" height="36" rx="6" fill="var(--accent-cyan)" fill-opacity="0.15" stroke="var(--accent-cyan)" stroke-width="2.5" /><text x="210" y="169" fill="var(--text-primary)">2</text>
    <rect x="240" y="150" width="40" height="36" rx="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="260" y="169" fill="var(--text-primary)">3</text>
  </g>
  <text x="330" y="169" font-family="system-ui, sans-serif" font-size="13" fill="var(--accent-cyan)">median = 2 (middle of 3 values)</text>
</svg>`,
};
