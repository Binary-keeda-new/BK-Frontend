import type { LearnInfo } from "@/lib/engine/types";

export const mergeIntervalsLearnInfo: LearnInfo = {
  problemStatement: {
    description:
      "Given an array of intervals where each interval is represented as [start, end], merge all intervals that overlap or touch, and return the smallest array of intervals that covers every input interval exactly once.",
    constraints: [
      "1 <= intervals.length <= 10^4",
      "intervals[i].length == 2",
      "-10^4 <= starti <= endi <= 10^4",
      "Intervals may be given in any order.",
    ],
    example: {
      input: "intervals = [[1,3],[2,6],[8,10],[15,18]]",
      output: "[[1,6],[8,10],[15,18]]",
      explanation: "[1,3] and [2,6] overlap (3 >= 2), so they merge into [1,6]; the remaining intervals don't touch anything.",
    },
  },
  whatIsIt: "Given a list of [start, end] intervals, collapse any that overlap or touch into the smallest equivalent set of non-overlapping intervals.",
  whyUseful: "Scheduling, calendar merging, and range-compression problems all reduce to this — e.g. merging a list of busy time slots into contiguous blocks.",
  howItWorks: [
    "Sort the intervals by their start value so any intervals that overlap become neighbors.",
    "Seed the merged list with the first (sorted) interval.",
    "Walk through the rest once, keeping track of the last merged interval's end.",
    "If the next interval starts before (or exactly at) that end, stretch the last merged interval's end to cover it; otherwise, start a brand-new merged interval.",
  ],
  limitations: ["Requires a sort first (O(n log n)); without pre-sorted input, this can't be done in a single O(n) pass."],
  diagram: `<svg viewBox="0 0 640 170" xmlns="http://www.w3.org/2000/svg" width="100%" style="max-width:640px">
  <text x="320" y="16" font-family="system-ui, sans-serif" font-size="12" fill="var(--text-secondary)" text-anchor="middle">[1,3] and [2,6] overlap, so they merge into [1,6]</text>
  <rect x="40" y="35" width="150" height="24" rx="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" />
  <text x="115" y="47" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">[1, 3]</text>
  <rect x="115" y="65" width="225" height="24" rx="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" />
  <text x="227" y="77" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">[2, 6]</text>
  <line x1="320" y1="95" x2="227" y2="112" stroke="var(--text-muted)" stroke-width="1.2" />
  <text x="320" y="108" font-family="system-ui, sans-serif" font-size="12" fill="var(--text-secondary)" text-anchor="middle">merge ↓</text>
  <rect x="40" y="120" width="300" height="26" rx="6" fill="var(--accent-cyan)" fill-opacity="0.15" stroke="var(--accent-cyan)" stroke-width="2.5" />
  <text x="190" y="133" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">[1, 6]</text>
  <rect x="400" y="120" width="60" height="26" rx="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" />
  <text x="430" y="133" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">[8,10]</text>
  <rect x="490" y="120" width="70" height="26" rx="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" />
  <text x="525" y="133" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">[15,18]</text>
  <text x="320" y="160" font-family="system-ui, sans-serif" font-size="12" fill="var(--text-secondary)" text-anchor="middle">result: [1,6], [8,10], [15,18]</text>
</svg>`,
};
