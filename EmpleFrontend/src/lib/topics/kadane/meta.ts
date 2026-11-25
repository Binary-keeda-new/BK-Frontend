import type { LearnInfo } from "@/lib/engine/types";

export const kadaneLearnInfo: LearnInfo = {
  problemStatement: {
    description:
      "Given an integer array that may contain negative numbers, find the contiguous subarray with the largest possible sum and return that sum, using a single left-to-right pass.",
    constraints: [
      "1 <= nums.length <= 10^5",
      "-10^4 <= nums[i] <= 10^4",
      "the array has at least one element (the subarray must be non-empty)",
    ],
    example: {
      input: "nums = [-2, 1, -3, 4, -1, 2, 1, -5, 4]",
      output: "6",
      explanation: "The subarray [4, -1, 2, 1] (indices 3 to 6) has the largest sum, 6.",
    },
  },
  whatIsIt:
    "Kadane's Algorithm finds the contiguous subarray with the largest possible sum, in a single pass over the array, even when the array contains negative numbers.",
  whyUseful:
    "A brute-force search over every possible subarray takes O(n²). Kadane's algorithm solves the same problem in O(n) using dynamic programming.",
  howItWorks: [
    "Initialize both currentSum and bestSum to the first element — a subarray of just one element is a valid starting point.",
    "At each new element, decide: extend the current subarray (currentSum + arr[i]) or abandon it and start fresh at this element (arr[i]) — pick whichever is larger as the new currentSum.",
    "Whenever currentSum exceeds bestSum, update bestSum (and remember the start/end indices that achieve it).",
    "After the single pass finishes, bestSum holds the maximum subarray sum over the entire array.",
  ],
  limitations: [
    "Undefined for an empty array — this visualizer reports an error rather than silently returning 0, since there's no subarray to speak of.",
  ],
  diagram: `<svg viewBox="0 0 640 170" xmlns="http://www.w3.org/2000/svg" width="100%" style="max-width:640px">
  <defs>
    <marker id="arrow-kadane" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 0 L 10 5 L 0 10 z" fill="var(--text-muted)" />
    </marker>
  </defs>
  <text x="20" y="16" font-family="system-ui, sans-serif" font-size="12" fill="var(--text-secondary)">Best subarray [4,-1,2,1] (indices 3-6), sum = 6</text>
  <rect x="20" y="30" width="38" height="44" rx="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="39" y="54" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">-2</text><text x="39" y="86" font-size="10" fill="var(--text-muted)" text-anchor="middle">0</text>
  <rect x="64" y="30" width="38" height="44" rx="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="83" y="54" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">1</text><text x="83" y="86" font-size="10" fill="var(--text-muted)" text-anchor="middle">1</text>
  <rect x="108" y="30" width="38" height="44" rx="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="127" y="54" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">-3</text><text x="127" y="86" font-size="10" fill="var(--text-muted)" text-anchor="middle">2</text>
  <rect x="152" y="30" width="38" height="44" rx="6" fill="var(--accent-green)" fill-opacity="0.15" stroke="var(--accent-green)" stroke-width="2.5" /><text x="171" y="54" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">4</text><text x="171" y="86" font-size="10" fill="var(--text-muted)" text-anchor="middle">3</text>
  <rect x="196" y="30" width="38" height="44" rx="6" fill="var(--accent-green)" fill-opacity="0.15" stroke="var(--accent-green)" stroke-width="2.5" /><text x="215" y="54" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">-1</text><text x="215" y="86" font-size="10" fill="var(--text-muted)" text-anchor="middle">4</text>
  <rect x="240" y="30" width="38" height="44" rx="6" fill="var(--accent-green)" fill-opacity="0.15" stroke="var(--accent-green)" stroke-width="2.5" /><text x="259" y="54" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">2</text><text x="259" y="86" font-size="10" fill="var(--text-muted)" text-anchor="middle">5</text>
  <rect x="284" y="30" width="38" height="44" rx="6" fill="var(--accent-green)" fill-opacity="0.15" stroke="var(--accent-green)" stroke-width="2.5" /><text x="303" y="54" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">1</text><text x="303" y="86" font-size="10" fill="var(--text-muted)" text-anchor="middle">6</text>
  <rect x="328" y="30" width="38" height="44" rx="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="347" y="54" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">-5</text><text x="347" y="86" font-size="10" fill="var(--text-muted)" text-anchor="middle">7</text>
  <rect x="372" y="30" width="38" height="44" rx="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="391" y="54" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">4</text><text x="391" y="86" font-size="10" fill="var(--text-muted)" text-anchor="middle">8</text>
  <path d="M 152 22 L 322 22" stroke="var(--accent-green)" stroke-width="1.5" fill="none" />
  <text x="237" y="14" font-size="12" fill="var(--accent-green)" text-anchor="middle" font-family="system-ui, sans-serif">bestSum = 6</text>
  <line x1="391" y1="30" x2="391" y2="14" stroke="var(--text-muted)" stroke-width="2" marker-end="url(#arrow-kadane)" />
  <text x="391" y="110" font-size="11" fill="var(--text-secondary)" text-anchor="middle" font-family="system-ui, sans-serif">scan ends at i=8</text>
  <text x="237" y="140" font-size="12" fill="var(--text-secondary)" text-anchor="middle" font-family="system-ui, sans-serif">currentSum resets to 1 at i=7, then rises to 5 — never beats bestSum again</text>
</svg>`,
};
