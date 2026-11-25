import type { LearnInfo } from "@/lib/engine/types";

export const maxCircularLearnInfo: LearnInfo = {
  problemStatement: {
    description:
      "Given a circular array of integers (the end of the array wraps back around to the beginning), find the maximum possible sum of a non-empty contiguous subarray, where the subarray is allowed to wrap around the end.",
    constraints: [
      "1 <= array.length <= 3 * 10^4",
      "-3 * 10^4 <= array[i] <= 3 * 10^4",
      "The subarray must be non-empty.",
      "A subarray may wrap from the last index back to index 0 at most once.",
    ],
    example: {
      input: "array = [5, -3, 5]",
      output: "10",
      explanation: "Wrapping around to take index 2 and index 0 (5 + 5 = 10) and skipping the -3 beats the best non-wrapping sum of 7.",
    },
  },
  whatIsIt:
    "An extension of Kadane's Algorithm: find the maximum-sum subarray, but allow the subarray to wrap around from the end of the array back to the start, as if the array were circular.",
  whyUseful:
    "Many real problems are naturally circular (scheduling around a clock, a circular buffer) — this technique reuses Kadane's O(n) approach instead of trying every rotation (O(n²)).",
  howItWorks: [
    "Run a normal Kadane's pass to get the best non-wrapping subarray sum.",
    "Run an inverted Kadane's pass to find the minimum-sum subarray.",
    "The best wrap-around subarray equals total sum minus that minimum subarray (the wrap takes 'everything except the worst contiguous chunk').",
    "The answer is the larger of the two — UNLESS every element is negative, in which case the wrap-around formula breaks down and the plain Kadane's answer is used instead.",
  ],
  limitations: ["The all-negative edge case must be handled explicitly, or the formula incorrectly returns 0 for an empty 'remaining' subarray."],
  diagram: `<svg viewBox="0 0 640 200" xmlns="http://www.w3.org/2000/svg" width="100%" style="max-width:640px">
  <defs>
    <marker id="arrow-max-circular" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M0,0 L10,5 L0,10 z" fill="var(--accent-cyan)" />
    </marker>
  </defs>
  <text x="320" y="18" font-family="system-ui, sans-serif" font-size="12" fill="var(--text-secondary)" text-anchor="middle">array = [5, -3, 5] — circular max subarray = 10</text>
  <path d="M 430 80 C 500 20, 140 20, 210 80" fill="none" stroke="var(--accent-cyan)" stroke-width="2" marker-end="url(#arrow-max-circular)" />
  <text x="320" y="35" font-family="system-ui, sans-serif" font-size="12" fill="var(--accent-cyan)" text-anchor="middle">wrap: 5 + 5 = 10</text>
  <rect x="210" y="80" width="60" height="50" rx="6" fill="var(--accent-cyan)" fill-opacity="0.15" stroke="var(--accent-cyan)" stroke-width="2.5" />
  <text x="240" y="105" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">5</text>
  <text x="240" y="145" font-size="10" fill="var(--text-muted)" text-anchor="middle">0</text>
  <rect x="290" y="80" width="60" height="50" rx="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" />
  <text x="320" y="105" font-size="13" fill="var(--text-muted)" text-anchor="middle" dominant-baseline="middle">-3</text>
  <text x="320" y="145" font-size="10" fill="var(--text-muted)" text-anchor="middle">1</text>
  <rect x="370" y="80" width="60" height="50" rx="6" fill="var(--accent-cyan)" fill-opacity="0.15" stroke="var(--accent-cyan)" stroke-width="2.5" />
  <text x="400" y="105" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">5</text>
  <text x="400" y="145" font-size="10" fill="var(--text-muted)" text-anchor="middle">2</text>
  <text x="320" y="175" font-family="system-ui, sans-serif" font-size="12" fill="var(--text-secondary)" text-anchor="middle">non-wrapping best (whole array) = 7, so the wrap-around answer wins</text>
</svg>`,
};
