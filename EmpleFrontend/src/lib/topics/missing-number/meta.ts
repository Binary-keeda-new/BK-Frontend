import type { LearnInfo } from "@/lib/engine/types";

export const missingNumberLearnInfo: LearnInfo = {
  problemStatement: {
    description:
      "You are given an array of length n-1 containing distinct numbers taken from the range 1 to n, with exactly one number missing. Find the missing number without using any extra data structure such as a hash set.",
    constraints: [
      "1 <= n <= 10^5",
      "array.length == n - 1",
      "Every value in the array is distinct and lies in [1, n]",
      "Exactly one number in [1, n] is absent from the array",
    ],
    example: {
      input: "n = 8, array = [1, 2, 3, 5, 6, 7, 8]",
      output: "4",
      explanation: "The numbers 1..8 should sum to 36; the array sums to 32, so the missing number is 36 - 32 = 4.",
    },
  },
  whatIsIt:
    "Given an array holding the numbers 1 through n with exactly one number removed, find the missing one.",
  whyUseful:
    "It's the simplest example of a 'use a closed-form formula instead of extra memory' trick — no hash set required.",
  howItWorks: [
    "The sum of every number from 1 to n has a closed form: n(n+1)/2 — no loop needed to compute it.",
    "Sum the array you actually have by scanning it once, left to right.",
    "The difference between the expected sum and the actual sum is exactly the value that never got added in — the missing number.",
    "Because the formula is computed directly, the whole technique is a single O(n) pass with O(1) extra space.",
  ],
  limitations: [
    "A single large array could overflow a fixed-width integer sum in C/C++/Java — an XOR-based version (XOR 1..n with every array element) avoids that risk entirely, since XOR never grows.",
  ],
  diagram: `<svg viewBox="0 0 640 170" xmlns="http://www.w3.org/2000/svg" width="100%" style="max-width:640px">
  <defs>
    <marker id="arrow-missing-number" markerWidth="8" markerHeight="8" refX="4" refY="4" orient="auto">
      <path d="M0,0 L8,4 L0,8 Z" fill="var(--accent-red)" />
    </marker>
  </defs>
  <text x="20" y="20" font-family="system-ui, sans-serif" font-size="12" fill="var(--text-secondary)">Sequence 1..8 — array = [1, 2, 3, 5, 6, 7, 8], one slot missing</text>
  <rect x="20" y="40" width="40" height="40" rx="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="40" y="60" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">1</text><text x="40" y="92" font-size="10" fill="var(--text-muted)" text-anchor="middle">0</text>
  <rect x="68" y="40" width="40" height="40" rx="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="88" y="60" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">2</text><text x="88" y="92" font-size="10" fill="var(--text-muted)" text-anchor="middle">1</text>
  <rect x="116" y="40" width="40" height="40" rx="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="136" y="60" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">3</text><text x="136" y="92" font-size="10" fill="var(--text-muted)" text-anchor="middle">2</text>
  <rect x="164" y="40" width="40" height="40" rx="6" fill="var(--accent-red)" fill-opacity="0.15" stroke="var(--accent-red)" stroke-width="2.5" stroke-dasharray="4 3" /><text x="184" y="60" font-size="13" fill="var(--accent-red)" text-anchor="middle" dominant-baseline="middle">?</text><text x="184" y="92" font-size="10" fill="var(--text-muted)" text-anchor="middle">missing</text>
  <rect x="212" y="40" width="40" height="40" rx="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="232" y="60" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">5</text><text x="232" y="92" font-size="10" fill="var(--text-muted)" text-anchor="middle">3</text>
  <rect x="260" y="40" width="40" height="40" rx="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="280" y="60" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">6</text><text x="280" y="92" font-size="10" fill="var(--text-muted)" text-anchor="middle">4</text>
  <rect x="308" y="40" width="40" height="40" rx="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="328" y="60" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">7</text><text x="328" y="92" font-size="10" fill="var(--text-muted)" text-anchor="middle">5</text>
  <rect x="356" y="40" width="40" height="40" rx="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="376" y="60" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">8</text><text x="376" y="92" font-size="10" fill="var(--text-muted)" text-anchor="middle">6</text>
  <path d="M184,86 L184,112" stroke="var(--accent-red)" stroke-width="1.5" marker-end="url(#arrow-missing-number)" />
  <text x="430" y="55" font-size="12" fill="var(--text-secondary)">expected sum = 8·9/2 = 36</text>
  <text x="430" y="75" font-size="12" fill="var(--text-secondary)">actual sum = 32</text>
  <text x="430" y="95" font-size="12" fill="var(--accent-red)">missing = 36 − 32 = 4</text>
</svg>`,
};
