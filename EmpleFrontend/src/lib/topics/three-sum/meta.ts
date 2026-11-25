import type { LearnInfo } from "@/lib/engine/types";

export const threeSumLearnInfo: LearnInfo = {
  problemStatement: {
    description:
      "Given an array of integers, find all unique triplets [a, b, c] drawn from the array such that a + b + c = 0. The same index cannot be reused within a triplet, and the result must not contain duplicate triplets.",
    constraints: [
      "3 <= array.length <= 3000",
      "-10^5 <= array[i] <= 10^5",
      "A triplet uses three distinct indices.",
      "The output must not contain duplicate triplets (as sets of values).",
    ],
    example: {
      input: "array = [-1, 0, 1, 2, -1, -4]",
      output: "[[-1, -1, 2], [-1, 0, 1]]",
      explanation: "Sorting gives [-4,-1,-1,0,1,2]; fixing each i and two-pointer scanning the rest finds both zero-sum triplets.",
    },
  },
  whatIsIt: "Find every unique triplet of numbers in an array that sums to zero.",
  whyUseful: "A natural extension of Two Sum — sorting first turns the inner search into a two-pointer scan instead of a nested loop, cutting brute force's O(n³) down to O(n²).",
  howItWorks: [
    "Sort the array.",
    "Fix one element at index i, then two-pointer scan the remainder (left just after i, right at the end).",
    "If the three-way sum is zero, record the triplet and move both pointers inward, skipping over duplicate values to avoid repeat triplets.",
    "If the sum is too small, move left inward (to increase it); if too large, move right inward (to decrease it).",
  ],
  limitations: ["Duplicate-skipping logic is essential for correctness — without it the same triplet would be reported multiple times."],
  diagram: `<svg viewBox="0 0 640 170" xmlns="http://www.w3.org/2000/svg" width="100%" style="max-width:640px">
  <text x="320" y="16" font-family="system-ui, sans-serif" font-size="12" fill="var(--text-secondary)" text-anchor="middle">sorted = [-4,-1,-1,0,1,2] — i, left and right meet at sum 0</text>
  <text x="245" y="55" font-family="system-ui, sans-serif" font-size="12" fill="var(--accent-cyan)" text-anchor="middle">i</text>
  <text x="295" y="55" font-family="system-ui, sans-serif" font-size="12" fill="var(--accent-cyan)" text-anchor="middle">left</text>
  <text x="445" y="55" font-family="system-ui, sans-serif" font-size="12" fill="var(--accent-cyan)" text-anchor="middle">right</text>
  <rect x="175" y="70" width="40" height="40" rx="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="195" y="90" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">-4</text>
  <text x="195" y="120" font-size="10" fill="var(--text-muted)" text-anchor="middle">0</text>
  <rect x="225" y="70" width="40" height="40" rx="6" fill="var(--accent-cyan)" fill-opacity="0.15" stroke="var(--accent-cyan)" stroke-width="2.5" /><text x="245" y="90" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">-1</text>
  <text x="245" y="120" font-size="10" fill="var(--text-muted)" text-anchor="middle">1</text>
  <rect x="275" y="70" width="40" height="40" rx="6" fill="var(--accent-cyan)" fill-opacity="0.15" stroke="var(--accent-cyan)" stroke-width="2.5" /><text x="295" y="90" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">-1</text>
  <text x="295" y="120" font-size="10" fill="var(--text-muted)" text-anchor="middle">2</text>
  <rect x="325" y="70" width="40" height="40" rx="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="345" y="90" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">0</text>
  <text x="345" y="120" font-size="10" fill="var(--text-muted)" text-anchor="middle">3</text>
  <rect x="375" y="70" width="40" height="40" rx="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="395" y="90" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">1</text>
  <text x="395" y="120" font-size="10" fill="var(--text-muted)" text-anchor="middle">4</text>
  <rect x="425" y="70" width="40" height="40" rx="6" fill="var(--accent-cyan)" fill-opacity="0.15" stroke="var(--accent-cyan)" stroke-width="2.5" /><text x="445" y="90" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">2</text>
  <text x="445" y="120" font-size="10" fill="var(--text-muted)" text-anchor="middle">5</text>
  <text x="320" y="152" font-family="system-ui, sans-serif" font-size="12" fill="var(--accent-cyan)" text-anchor="middle">-1 + -1 + 2 = 0 → triplet found</text>
</svg>`,
};
