import type { LearnInfo } from "@/lib/engine/types";

export const singleElementLearnInfo: LearnInfo = {
  problemStatement: {
    description:
      "Given a sorted array in which every element appears exactly twice except for one element that appears exactly once, find and return that single element. The solution should run faster than the obvious O(n) linear scan.",
    constraints: [
      "1 <= array.length <= 10^5",
      "array.length is odd.",
      "0 <= array[i] <= 10^5",
      "The array is sorted in non-decreasing order.",
      "Every element appears exactly twice, except for one element which appears exactly once.",
    ],
    example: {
      input: "array = [1, 1, 2, 3, 3, 4, 4, 8, 8]",
      output: "2",
      explanation: "Every value appears twice except 2 at index 2 — a binary search over pair boundaries finds it in O(log n).",
    },
  },
  whatIsIt:
    "Given a sorted array where every element appears exactly twice except for one, this technique finds that lone element in O(log n) instead of the obvious O(n) linear scan.",
  whyUseful:
    "It shows how a structural invariant (pairs always start at even indices, until the single element shifts everything) can be exploited by binary search, even when nothing is being directly compared to a target value.",
  howItWorks: [
    "Before the single element, every pair (duplicate) starts at an even index. After it, every pair starts at an odd index.",
    "Shrink a window [left, right] (right starts at length-2) by checking a rounded-down-to-even `mid`.",
    "If arr[mid] == arr[mid+1], the pairing is still intact up to and including mid+1, so the single element is further right.",
    "If they don't match, the pairing already broke, so the single element is at or before mid.",
    "The window collapses to the single element's index.",
  ],
  limitations: ["Requires the array to be sorted and every value except one to appear exactly twice — it gives a wrong answer silently if those preconditions aren't met."],
  diagram: `<svg viewBox="0 0 640 170" xmlns="http://www.w3.org/2000/svg" width="100%" style="max-width:640px">
  <text x="320" y="16" font-family="system-ui, sans-serif" font-size="12" fill="var(--text-secondary)" text-anchor="middle">array = [1,1,2,3,3,4,4,8,8] — every value is paired except index 2</text>
  <text x="204" y="40" font-family="system-ui, sans-serif" font-size="12" fill="var(--accent-cyan)" text-anchor="middle">lone</text>
  <rect x="108" y="55" width="40" height="40" rx="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="128" y="75" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">1</text>
  <rect x="156" y="55" width="40" height="40" rx="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="176" y="75" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">1</text>
  <rect x="204" y="55" width="40" height="40" rx="6" fill="var(--accent-cyan)" fill-opacity="0.15" stroke="var(--accent-cyan)" stroke-width="2.5" /><text x="224" y="75" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">2</text>
  <rect x="252" y="55" width="40" height="40" rx="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="272" y="75" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">3</text>
  <rect x="300" y="55" width="40" height="40" rx="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="320" y="75" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">3</text>
  <rect x="348" y="55" width="40" height="40" rx="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="368" y="75" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">4</text>
  <rect x="396" y="55" width="40" height="40" rx="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="416" y="75" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">4</text>
  <rect x="444" y="55" width="40" height="40" rx="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="464" y="75" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">8</text>
  <rect x="492" y="55" width="40" height="40" rx="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="512" y="75" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">8</text>
  <path d="M 128 103 L 128 110 L 176 110 L 176 103" fill="none" stroke="var(--text-muted)" stroke-width="1.2" />
  <path d="M 272 103 L 272 110 L 320 110 L 320 103" fill="none" stroke="var(--text-muted)" stroke-width="1.2" />
  <path d="M 368 103 L 368 110 L 416 110 L 416 103" fill="none" stroke="var(--text-muted)" stroke-width="1.2" />
  <path d="M 464 103 L 464 110 L 512 110 L 512 103" fill="none" stroke="var(--text-muted)" stroke-width="1.2" />
  <text x="224" y="145" font-size="10" fill="var(--text-muted)" text-anchor="middle">idx 2</text>
  <text x="320" y="162" font-family="system-ui, sans-serif" font-size="12" fill="var(--accent-cyan)" text-anchor="middle">binary search over pair boundaries narrows straight to index 2</text>
</svg>`,
};
