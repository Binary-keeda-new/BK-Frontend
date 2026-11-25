import type { LearnInfo } from "@/lib/engine/types";

export const twoSumLearnInfo: LearnInfo = {
  problemStatement: {
    description:
      "Given an array of integers and an integer target, return the indices of the two numbers whose values add up to the target. Exactly one valid pair is guaranteed to exist, and the same element may not be used twice.",
    constraints: [
      "2 <= nums.length <= 10^4",
      "-10^9 <= nums[i] <= 10^9",
      "-10^9 <= target <= 10^9",
      "Exactly one valid pair of indices exists.",
    ],
    example: {
      input: "nums = [2,7,11,15], target = 9",
      output: "[0, 1]",
      explanation: "nums[0] + nums[1] = 2 + 7 = 9, so indices 0 and 1 are returned.",
    },
  },
  whatIsIt: "Given an array and a target sum, find the indices of two numbers that add up to the target.",
  whyUseful: "One of the most common interview questions — it's a clean demonstration of trading space for time: a hash map turns an O(n²) brute-force search into a single O(n) pass.",
  howItWorks: [
    "Create an empty hash map from a value seen so far to its index.",
    "Walk the array once; at each number, compute its complement (target − number).",
    "Check whether that complement is already a key in the map — if so, its stored index together with the current index is the answer.",
    "Otherwise, store the current number and its index in the map, and move on to the next element.",
  ],
  limitations: ["Assumes exactly one valid pair exists (or that the first found pair is acceptable); doesn't enumerate every possible pair."],
  diagram: `<svg viewBox="0 0 640 160" xmlns="http://www.w3.org/2000/svg" width="100%" style="max-width:640px">
  <defs>
    <marker id="arrow-two-sum" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M0,0 L10,5 L0,10 z" fill="var(--accent-cyan)" />
    </marker>
  </defs>
  <text x="320" y="16" font-family="system-ui, sans-serif" font-size="12" fill="var(--text-secondary)" text-anchor="middle">target = 9</text>
  <rect x="220" y="24" width="200" height="22" rx="5" fill="none" stroke="var(--text-muted)" stroke-width="1" stroke-dasharray="3 2" />
  <rect x="240" y="60" width="50" height="50" rx="6" fill="var(--accent-cyan)" fill-opacity="0.15" stroke="var(--accent-cyan)" stroke-width="2.5" /><text x="265" y="85" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">2</text>
  <text x="265" y="128" font-size="10" fill="var(--text-muted)" text-anchor="middle">0</text>
  <rect x="300" y="60" width="50" height="50" rx="6" fill="var(--accent-cyan)" fill-opacity="0.15" stroke="var(--accent-cyan)" stroke-width="2.5" /><text x="325" y="85" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">7</text>
  <text x="325" y="128" font-size="10" fill="var(--text-muted)" text-anchor="middle">1</text>
  <rect x="360" y="60" width="50" height="50" rx="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="385" y="85" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">11</text>
  <text x="385" y="128" font-size="10" fill="var(--text-muted)" text-anchor="middle">2</text>
  <rect x="420" y="60" width="50" height="50" rx="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="445" y="85" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">15</text>
  <text x="445" y="128" font-size="10" fill="var(--text-muted)" text-anchor="middle">3</text>
  <path d="M 265 60 C 280 40, 310 40, 325 60" fill="none" stroke="var(--accent-cyan)" stroke-width="2" marker-end="url(#arrow-two-sum)" />
  <text x="295" y="35" font-family="system-ui, sans-serif" font-size="12" fill="var(--accent-cyan)" text-anchor="middle">2 + 7 = 9</text>
</svg>`,
};
