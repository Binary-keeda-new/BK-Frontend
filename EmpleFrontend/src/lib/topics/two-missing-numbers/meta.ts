import type { LearnInfo } from "@/lib/engine/types";

export const twoMissingLearnInfo: LearnInfo = {
  problemStatement: {
    description:
      "You are given an array of length n-2 containing distinct numbers taken from the range 1 to n, with exactly two numbers missing. Find both missing numbers using only O(1) extra space, without sorting and without a hash set.",
    constraints: [
      "3 <= n <= 10^5",
      "array.length == n - 2",
      "Every value in the array is distinct and lies in [1, n]",
      "Exactly two numbers in [1, n] are absent from the array",
    ],
    example: {
      input: "n = 8, array = [1, 2, 4, 5, 7, 8]",
      output: "3, 6",
      explanation: "XORing 1..8 with every array element leaves x^y = 3^6 = 5; its rightmost set bit splits the numbers into a group containing only 3 and a group containing only 6.",
    },
  },
  whatIsIt:
    "Given an array holding the numbers 1 through n with exactly TWO numbers removed, find both of them.",
  whyUseful:
    "It extends the single-missing-number XOR trick with one clever extra step — a great example of using a bit trick (isolating one differing bit) to split a problem in two.",
  howItWorks: [
    "XOR every number 1..n together with every array element. Every number that's present cancels out (appears twice); only the two missing numbers x and y remain, XORed together.",
    "Since x ≠ y, they differ in at least one bit. Isolate any one such bit using `diff & (-diff)` — the rightmost set bit of x^y.",
    "Split every number from 1..n and every array element into two groups based on whether that bit is set. x and y land in different groups by construction.",
    "XOR each group separately — within a group, every present number still cancels out, leaving just x in one group and y in the other.",
  ],
  limitations: ["Requires exactly two missing numbers from a known contiguous range 1..n — a different technique is needed for an arbitrary unsorted set of missing values."],
  diagram: `<svg viewBox="0 0 640 170" xmlns="http://www.w3.org/2000/svg" width="100%" style="max-width:640px">
  <defs>
    <marker id="arrow-two-missing" markerWidth="8" markerHeight="8" refX="4" refY="4" orient="auto">
      <path d="M0,0 L8,4 L0,8 Z" fill="var(--accent-red)" />
    </marker>
  </defs>
  <text x="20" y="20" font-family="system-ui, sans-serif" font-size="12" fill="var(--text-secondary)">Sequence 1..8 — array = [1, 2, 4, 5, 7, 8], two slots missing</text>
  <rect x="20" y="40" width="40" height="40" rx="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="40" y="60" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">1</text><text x="40" y="92" font-size="10" fill="var(--text-muted)" text-anchor="middle">0</text>
  <rect x="68" y="40" width="40" height="40" rx="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="88" y="60" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">2</text><text x="88" y="92" font-size="10" fill="var(--text-muted)" text-anchor="middle">1</text>
  <rect x="116" y="40" width="40" height="40" rx="6" fill="var(--accent-red)" fill-opacity="0.15" stroke="var(--accent-red)" stroke-width="2.5" stroke-dasharray="4 3" /><text x="136" y="60" font-size="13" fill="var(--accent-red)" text-anchor="middle" dominant-baseline="middle">?</text><text x="136" y="92" font-size="10" fill="var(--text-muted)" text-anchor="middle">x = 3</text>
  <rect x="164" y="40" width="40" height="40" rx="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="184" y="60" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">4</text><text x="184" y="92" font-size="10" fill="var(--text-muted)" text-anchor="middle">2</text>
  <rect x="212" y="40" width="40" height="40" rx="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="232" y="60" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">5</text><text x="232" y="92" font-size="10" fill="var(--text-muted)" text-anchor="middle">3</text>
  <rect x="260" y="40" width="40" height="40" rx="6" fill="var(--accent-red)" fill-opacity="0.15" stroke="var(--accent-red)" stroke-width="2.5" stroke-dasharray="4 3" /><text x="280" y="60" font-size="13" fill="var(--accent-red)" text-anchor="middle" dominant-baseline="middle">?</text><text x="280" y="92" font-size="10" fill="var(--text-muted)" text-anchor="middle">y = 6</text>
  <rect x="308" y="40" width="40" height="40" rx="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="328" y="60" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">7</text><text x="328" y="92" font-size="10" fill="var(--text-muted)" text-anchor="middle">4</text>
  <rect x="356" y="40" width="40" height="40" rx="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="376" y="60" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">8</text><text x="376" y="92" font-size="10" fill="var(--text-muted)" text-anchor="middle">5</text>
  <text x="430" y="55" font-size="12" fill="var(--text-secondary)">x ^ y = 3 ^ 6 = 5</text>
  <text x="430" y="75" font-size="12" fill="var(--text-secondary)">rightmost set bit = 1</text>
  <text x="430" y="95" font-size="12" fill="var(--accent-red)">splits x = 3 and y = 6</text>
</svg>`,
};
