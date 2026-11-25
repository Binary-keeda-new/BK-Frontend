import type { LearnInfo } from "@/lib/engine/types";

export const removeDuplicatesLearnInfo: LearnInfo = {
  problemStatement: {
    description:
      "Given a sorted array of integers, remove the duplicates in place so that each unique value appears only once, with the unique values occupying the front of the array in their original order. Return the count of unique values.",
    constraints: [
      "0 <= array.length <= 10^5",
      "-10^4 <= array[i] <= 10^4",
      "array is sorted in non-decreasing order",
      "Must be done in place with O(1) extra space",
    ],
    example: {
      input: "array = [1, 1, 2, 2, 2, 3, 4, 4, 5]",
      output: "5 — array becomes [1, 2, 3, 4, 5, ...]",
      explanation: "The slow pointer writes each newly-seen distinct value right after the last one, so indices [0, 4] end up holding 1, 2, 3, 4, 5.",
    },
  },
  whatIsIt:
    "Given a sorted array with duplicate values, rearrange it in place so the unique values occupy the front, and report how many there are.",
  whyUseful:
    "Because the array is sorted, duplicates are always adjacent — a two-pointer scan removes them in one O(n) pass with no extra memory, instead of needing a hash set.",
  howItWorks: [
    "A slow pointer marks the end of the 'unique values so far' region.",
    "A fast pointer scans ahead, looking for the next value different from arr[slow].",
    "When it finds one, slow advances by one and that new value is written there.",
    "After the scan, indices [0, slow] hold every unique value, in order.",
  ],
  limitations: ["Requires the input to already be sorted — this technique doesn't work on an unsorted array."],
  diagram: `<svg viewBox="0 0 640 170" xmlns="http://www.w3.org/2000/svg" width="100%" style="max-width:640px">
  <defs>
    <marker id="arrow-remove-duplicates" markerWidth="8" markerHeight="8" refX="4" refY="4" orient="auto">
      <path d="M0,0 L8,4 L0,8 Z" fill="var(--text-muted)" />
    </marker>
  </defs>
  <text x="20" y="18" font-family="system-ui, sans-serif" font-size="12" fill="var(--text-secondary)">array = [1, 1, 2, 2, 2, 3, 4, 4, 5] — fast found a new distinct value</text>
  <rect x="20" y="34" width="40" height="40" rx="6" fill="var(--accent-green)" fill-opacity="0.15" stroke="var(--accent-green)" stroke-width="2.5" /><text x="40" y="54" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">1</text><text x="40" y="86" font-size="10" fill="var(--text-muted)" text-anchor="middle">0</text>
  <rect x="68" y="34" width="40" height="40" rx="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="88" y="54" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">1</text><text x="88" y="86" font-size="10" fill="var(--text-muted)" text-anchor="middle">1</text>
  <rect x="116" y="34" width="40" height="40" rx="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="136" y="54" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">2</text><text x="136" y="86" font-size="10" fill="var(--text-muted)" text-anchor="middle">2</text>
  <rect x="164" y="34" width="40" height="40" rx="6" fill="var(--accent-cyan)" fill-opacity="0.15" stroke="var(--accent-cyan)" stroke-width="2.5" /><text x="184" y="54" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">2</text><text x="184" y="86" font-size="10" fill="var(--text-muted)" text-anchor="middle">3</text>
  <rect x="212" y="34" width="40" height="40" rx="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="232" y="54" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">2</text><text x="232" y="86" font-size="10" fill="var(--text-muted)" text-anchor="middle">4</text>
  <rect x="260" y="34" width="40" height="40" rx="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="280" y="54" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">3</text><text x="280" y="86" font-size="10" fill="var(--text-muted)" text-anchor="middle">5</text>
  <rect x="308" y="34" width="40" height="40" rx="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="328" y="54" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">4</text><text x="328" y="86" font-size="10" fill="var(--text-muted)" text-anchor="middle">6</text>
  <rect x="356" y="34" width="40" height="40" rx="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="376" y="54" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">4</text><text x="376" y="86" font-size="10" fill="var(--text-muted)" text-anchor="middle">7</text>
  <rect x="404" y="34" width="40" height="40" rx="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="424" y="54" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">5</text><text x="424" y="86" font-size="10" fill="var(--text-muted)" text-anchor="middle">8</text>
  <path d="M40,110 L40,80" stroke="var(--accent-green)" stroke-width="1.5" marker-end="url(#arrow-remove-duplicates)" />
  <text x="40" y="124" font-size="12" fill="var(--accent-green)" text-anchor="middle">slow=1</text>
  <path d="M184,110 L184,80" stroke="var(--accent-cyan)" stroke-width="1.5" marker-end="url(#arrow-remove-duplicates)" />
  <text x="184" y="124" font-size="12" fill="var(--accent-cyan)" text-anchor="middle">fast=3</text>
  <text x="300" y="118" font-size="12" fill="var(--text-secondary)">arr[fast]=2 ≠ arr[slow]=1 → advance slow, write 2</text>
</svg>`,
};
