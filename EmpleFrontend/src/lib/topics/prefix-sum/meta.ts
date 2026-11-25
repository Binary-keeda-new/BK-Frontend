import type { LearnInfo } from "@/lib/engine/types";

export const prefixSumLearnInfo: LearnInfo = {
  problemStatement: {
    description:
      "Given an array of integers, build a prefix sum array where prefix[i] holds the running total of all elements from index 0 through i. Then, given a range [left, right], answer the sum of that range in O(1) time using the prefix array.",
    constraints: [
      "1 <= nums.length <= 10^5",
      "-10^4 <= nums[i] <= 10^4",
      "0 <= left <= right < nums.length",
      "the prefix array must be built once before any range query runs",
    ],
    example: {
      input: "nums = [3, 1, 4, 1, 5, 9, 2, 6], query sum(left=1, right=4)",
      output: "11",
      explanation: "prefix = [3, 4, 8, 9, 14, 23, 25, 31]; sum(1,4) = prefix[4] - prefix[0] = 14 - 3 = 11.",
    },
  },
  whatIsIt:
    "A prefix sum array stores, at each index i, the running total of all elements from the start of the array up to i. Once built, it answers any range-sum query in constant time.",
  whyUseful:
    "Without it, summing a range [left, right] takes O(n) per query. With it, the same query is O(1) — a huge win when there are many queries on the same array.",
  howItWorks: [
    "Build phase: set prefix[0] = arr[0].",
    "Build phase: for every later index i, set prefix[i] = prefix[i-1] + arr[i], so prefix[i] always holds the running total of arr[0..i].",
    "Query phase: for a range [left, right], prefix[right] already holds the total of everything from index 0 up to right.",
    "Query phase: subtract prefix[left-1] to remove the part before the range (skip the subtraction when left is 0, since there's nothing before it) — the result is sum(left, right).",
  ],
  limitations: ["Rebuilding is required after the underlying array changes — the prefix array doesn't update itself."],
  diagram: `<svg viewBox="0 0 640 190" xmlns="http://www.w3.org/2000/svg" width="100%" style="max-width:640px">
  <defs>
    <marker id="arrow-prefix-sum" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 0 L 10 5 L 0 10 z" fill="var(--text-muted)" />
    </marker>
  </defs>
  <text x="20" y="14" font-family="system-ui, sans-serif" font-size="12" fill="var(--text-secondary)">array (query range [1,4] highlighted)</text>
  <g>
    <rect x="20" y="20" width="44" height="44" rx="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="42" y="44" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">3</text>
    <rect x="68" y="20" width="44" height="44" rx="6" fill="var(--accent-cyan)" fill-opacity="0.15" stroke="var(--accent-cyan)" stroke-width="2.5" /><text x="90" y="44" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">1</text>
    <rect x="116" y="20" width="44" height="44" rx="6" fill="var(--accent-cyan)" fill-opacity="0.15" stroke="var(--accent-cyan)" stroke-width="2.5" /><text x="138" y="44" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">4</text>
    <rect x="164" y="20" width="44" height="44" rx="6" fill="var(--accent-cyan)" fill-opacity="0.15" stroke="var(--accent-cyan)" stroke-width="2.5" /><text x="186" y="44" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">1</text>
    <rect x="212" y="20" width="44" height="44" rx="6" fill="var(--accent-cyan)" fill-opacity="0.15" stroke="var(--accent-cyan)" stroke-width="2.5" /><text x="234" y="44" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">5</text>
    <rect x="260" y="20" width="44" height="44" rx="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="282" y="44" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">9</text>
    <rect x="308" y="20" width="44" height="44" rx="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="330" y="44" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">2</text>
    <rect x="356" y="20" width="44" height="44" rx="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="378" y="44" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">6</text>
  </g>
  <text x="20" y="80" font-family="system-ui, sans-serif" font-size="12" fill="var(--text-secondary)">prefix[] (cumulative)</text>
  <g>
    <rect x="20" y="86" width="44" height="44" rx="6" fill="var(--accent-orange)" fill-opacity="0.15" stroke="var(--accent-orange)" stroke-width="2.5" /><text x="42" y="110" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">3</text>
    <rect x="68" y="86" width="44" height="44" rx="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="90" y="110" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">4</text>
    <rect x="116" y="86" width="44" height="44" rx="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="138" y="110" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">8</text>
    <rect x="164" y="86" width="44" height="44" rx="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="186" y="110" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">9</text>
    <rect x="212" y="86" width="44" height="44" rx="6" fill="var(--accent-orange)" fill-opacity="0.15" stroke="var(--accent-orange)" stroke-width="2.5" /><text x="234" y="110" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">14</text>
    <rect x="260" y="86" width="44" height="44" rx="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="282" y="110" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">23</text>
    <rect x="308" y="86" width="44" height="44" rx="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="330" y="110" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">25</text>
    <rect x="356" y="86" width="44" height="44" rx="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="378" y="110" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">31</text>
  </g>
  <text x="20" y="146" font-size="10" fill="var(--text-muted)">0</text>
  <text x="68" y="146" font-size="10" fill="var(--text-muted)">1</text>
  <text x="116" y="146" font-size="10" fill="var(--text-muted)">2</text>
  <text x="164" y="146" font-size="10" fill="var(--text-muted)">3</text>
  <text x="212" y="146" font-size="10" fill="var(--text-muted)">4</text>
  <text x="260" y="146" font-size="10" fill="var(--text-muted)">5</text>
  <text x="308" y="146" font-size="10" fill="var(--text-muted)">6</text>
  <text x="356" y="146" font-size="10" fill="var(--text-muted)">7</text>
  <path d="M 234 86 L 234 70 L 42 70 L 42 86" stroke="var(--accent-orange)" stroke-width="1.5" fill="none" marker-end="url(#arrow-prefix-sum)" />
  <text x="320" y="172" font-family="system-ui, sans-serif" font-size="12" fill="var(--accent-orange)" text-anchor="middle">sum(1,4) = prefix[4] - prefix[0] = 14 - 3 = 11</text>
</svg>`,
};
