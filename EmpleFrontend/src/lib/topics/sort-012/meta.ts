import type { LearnInfo } from "@/lib/engine/types";

export const sort012LearnInfo: LearnInfo = {
  problemStatement: {
    description:
      "Given an array containing only the integers 0, 1, and 2, sort it in place so that all 0s come first, then all 1s, then all 2s — in a single pass and without using a general-purpose comparison sort.",
    constraints: [
      "1 <= array.length <= 10^5",
      "Every element of array is 0, 1, or 2",
      "Must be solved in a single pass with O(1) extra space",
    ],
    example: {
      input: "array = [2, 0, 1, 2, 1, 0, 0, 2, 1]",
      output: "[0, 0, 0, 1, 1, 1, 2, 2, 2]",
      explanation: "Three pointers (low, mid, high) partition the array into a 0-region, a 1-region, and a 2-region as mid scans left to right.",
    },
  },
  whatIsIt:
    "The Dutch National Flag problem: given an array containing only the values 0, 1, and 2, sort it in a single pass without a general-purpose comparison sort.",
  whyUseful:
    "A general sort costs O(n log n). Because there are only three possible values, a three-way partition does the same job in O(n) with O(1) extra space.",
  howItWorks: [
    "Three pointers divide the array into four conceptual regions: [0s | 1s | unprocessed | 2s].",
    "low marks the end of the 0-region, mid scans the unprocessed region, high marks the start of the 2-region.",
    "If arr[mid] is 0, swap it to the front (low) and advance both low and mid.",
    "If arr[mid] is 1, it's already correctly placed — just advance mid.",
    "If arr[mid] is 2, swap it to the back (high) and pull high inward — but mid stays, since the newly swapped-in value hasn't been checked yet.",
  ],
  limitations: ["Only works when the array is known to contain exactly three distinct values — a general sort is needed otherwise."],
  diagram: `<svg viewBox="0 0 640 170" xmlns="http://www.w3.org/2000/svg" width="100%" style="max-width:640px">
  <defs>
    <marker id="arrow-sort-012" markerWidth="8" markerHeight="8" refX="4" refY="4" orient="auto">
      <path d="M0,0 L8,4 L0,8 Z" fill="var(--text-muted)" />
    </marker>
  </defs>
  <text x="20" y="18" font-family="system-ui, sans-serif" font-size="12" fill="var(--text-secondary)">array = [2, 0, 1, 2, 1, 0, 0, 2, 1] — arr[mid]=2 will swap with high</text>
  <rect x="20" y="34" width="40" height="40" rx="6" fill="var(--accent-cyan)" fill-opacity="0.15" stroke="var(--accent-cyan)" stroke-width="2.5" /><text x="40" y="54" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">2</text><text x="40" y="86" font-size="10" fill="var(--text-muted)" text-anchor="middle">0</text>
  <rect x="68" y="34" width="40" height="40" rx="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="88" y="54" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">0</text><text x="88" y="86" font-size="10" fill="var(--text-muted)" text-anchor="middle">1</text>
  <rect x="116" y="34" width="40" height="40" rx="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="136" y="54" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">1</text><text x="136" y="86" font-size="10" fill="var(--text-muted)" text-anchor="middle">2</text>
  <rect x="164" y="34" width="40" height="40" rx="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="184" y="54" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">2</text><text x="184" y="86" font-size="10" fill="var(--text-muted)" text-anchor="middle">3</text>
  <rect x="212" y="34" width="40" height="40" rx="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="232" y="54" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">1</text><text x="232" y="86" font-size="10" fill="var(--text-muted)" text-anchor="middle">4</text>
  <rect x="260" y="34" width="40" height="40" rx="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="280" y="54" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">0</text><text x="280" y="86" font-size="10" fill="var(--text-muted)" text-anchor="middle">5</text>
  <rect x="308" y="34" width="40" height="40" rx="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="328" y="54" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">0</text><text x="328" y="86" font-size="10" fill="var(--text-muted)" text-anchor="middle">6</text>
  <rect x="356" y="34" width="40" height="40" rx="6" fill="var(--accent-red)" fill-opacity="0.15" stroke="var(--accent-red)" stroke-width="2.5" /><text x="376" y="54" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">2</text><text x="376" y="86" font-size="10" fill="var(--text-muted)" text-anchor="middle">7</text>
  <rect x="404" y="34" width="40" height="40" rx="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="424" y="54" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">1</text><text x="424" y="86" font-size="10" fill="var(--text-muted)" text-anchor="middle">8</text>
  <path d="M40,110 L40,80" stroke="var(--accent-green)" stroke-width="1.5" marker-end="url(#arrow-sort-012)" />
  <text x="40" y="124" font-size="11" fill="var(--accent-green)" text-anchor="middle">low=0</text>
  <path d="M40,130 L40,80" stroke="var(--accent-cyan)" stroke-width="1.5" marker-end="url(#arrow-sort-012)" />
  <text x="90" y="134" font-size="11" fill="var(--accent-cyan)" text-anchor="middle">mid=0</text>
  <path d="M376,110 L376,80" stroke="var(--accent-red)" stroke-width="1.5" marker-end="url(#arrow-sort-012)" />
  <text x="376" y="124" font-size="11" fill="var(--accent-red)" text-anchor="middle">high=8</text>
</svg>`,
};
