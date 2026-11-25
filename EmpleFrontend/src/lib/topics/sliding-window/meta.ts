import type { LearnInfo } from "@/lib/engine/types";

export const slidingWindowLearnInfo: LearnInfo = {
  problemStatement: {
    description:
      "Given an array of integers and a fixed window size k, compute the sum of every contiguous subarray (window) of size k as the window slides from the start of the array to the end, without recomputing each sum from scratch.",
    constraints: [
      "1 <= nums.length <= 10^4",
      "1 <= k <= nums.length",
      "-10^4 <= nums[i] <= 10^4",
      "the window size k is fixed for the whole scan",
    ],
    example: {
      input: "nums = [4, 2, 9, 7, 3, 5, 1, 8], k = 3",
      output: "[15, 18, 19, 15, 9, 14]",
      explanation: "The first window [4,2,9] sums to 15; sliding right drops 4 and adds 7 for 18, and so on until the window reaches the end.",
    },
  },
  whatIsIt:
    "The sliding window technique maintains a contiguous range of fixed size over an array and moves it one step at a time, updating the running result incrementally instead of recomputing it from scratch.",
  whyUseful:
    "It turns many O(n·k) brute-force problems (like 'find every window's sum') into O(n), by reusing work from the previous window.",
  howItWorks: [
    "Compute the sum of the first k elements directly — this is the first window, covering indices [0, k-1].",
    "To slide the window one position to the right, subtract the element leaving on the left edge and add the element entering on the right edge — an O(1) update instead of re-summing the window.",
    "Record the new window sum, then repeat the slide for the next position.",
    "Stop once the window's right edge reaches the last index of the array — every window of size k has then been visited exactly once.",
  ],
  limitations: ["This fixed-size version assumes k is known in advance and k ≤ array length."],
  diagram: `<svg viewBox="0 0 640 170" xmlns="http://www.w3.org/2000/svg" width="100%" style="max-width:640px">
  <defs>
    <marker id="arrow-sliding-window" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 0 L 10 5 L 0 10 z" fill="var(--text-muted)" />
    </marker>
  </defs>
  <text x="20" y="18" font-family="system-ui, sans-serif" font-size="12" fill="var(--text-secondary)">First window (k=3) at indices [0,2]: sum = 4 + 2 + 9 = 15</text>
  <rect x="20" y="30" width="44" height="44" rx="6" fill="var(--accent-cyan)" fill-opacity="0.15" stroke="var(--accent-cyan)" stroke-width="2.5" />
  <text x="42" y="54" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">4</text>
  <text x="42" y="86" font-size="10" fill="var(--text-muted)" text-anchor="middle">0</text>
  <rect x="70" y="30" width="44" height="44" rx="6" fill="var(--accent-cyan)" fill-opacity="0.15" stroke="var(--accent-cyan)" stroke-width="2.5" />
  <text x="92" y="54" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">2</text>
  <text x="92" y="86" font-size="10" fill="var(--text-muted)" text-anchor="middle">1</text>
  <rect x="120" y="30" width="44" height="44" rx="6" fill="var(--accent-cyan)" fill-opacity="0.15" stroke="var(--accent-cyan)" stroke-width="2.5" />
  <text x="142" y="54" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">9</text>
  <text x="142" y="86" font-size="10" fill="var(--text-muted)" text-anchor="middle">2</text>
  <rect x="170" y="30" width="44" height="44" rx="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" />
  <text x="192" y="54" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">7</text>
  <text x="192" y="86" font-size="10" fill="var(--text-muted)" text-anchor="middle">3</text>
  <rect x="220" y="30" width="44" height="44" rx="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" />
  <text x="242" y="54" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">3</text>
  <text x="242" y="86" font-size="10" fill="var(--text-muted)" text-anchor="middle">4</text>
  <rect x="270" y="30" width="44" height="44" rx="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" />
  <text x="292" y="54" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">5</text>
  <text x="292" y="86" font-size="10" fill="var(--text-muted)" text-anchor="middle">5</text>
  <rect x="320" y="30" width="44" height="44" rx="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" />
  <text x="342" y="54" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">1</text>
  <text x="342" y="86" font-size="10" fill="var(--text-muted)" text-anchor="middle">6</text>
  <rect x="370" y="30" width="44" height="44" rx="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" />
  <text x="392" y="54" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">8</text>
  <text x="392" y="86" font-size="10" fill="var(--text-muted)" text-anchor="middle">7</text>
  <text x="92" y="112" font-size="12" fill="var(--accent-cyan)" text-anchor="middle" font-family="system-ui, sans-serif">window sum = 15</text>
  <line x1="42" y1="30" x2="42" y2="10" stroke="var(--accent-orange)" stroke-width="2" marker-end="url(#arrow-sliding-window)" />
  <text x="20" y="132" font-size="11" fill="var(--accent-orange)" text-anchor="middle" font-family="system-ui, sans-serif">-4 leaves</text>
  <text x="192" y="132" font-size="11" fill="var(--accent-orange)" text-anchor="middle" font-family="system-ui, sans-serif">+7 enters</text>
  <path d="M 164 54 L 214 54" stroke="var(--text-muted)" stroke-width="2" marker-end="url(#arrow-sliding-window)" fill="none" />
  <text x="430" y="58" font-size="12" fill="var(--text-secondary)" font-family="system-ui, sans-serif">slide right → next window = [2,9,7], sum 18</text>
</svg>`,
};
