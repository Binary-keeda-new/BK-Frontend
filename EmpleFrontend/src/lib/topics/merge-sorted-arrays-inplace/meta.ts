import type { LearnInfo } from "@/lib/engine/types";

export const mergeSortedInplaceLearnInfo: LearnInfo = {
  problemStatement: {
    description:
      "Given two arrays, each already sorted in non-decreasing order, rearrange their elements — by swapping in place, with no auxiliary array — so that together they hold every value from both arrays in sorted order.",
    constraints: [
      "1 <= arr1.length, arr2.length <= 10^3",
      "-10^4 <= arr1[i], arr2[i] <= 10^4",
      "arr1 and arr2 are each sorted in non-decreasing order.",
      "No extra array may be allocated to perform the merge.",
    ],
    example: {
      input: "arr1 = [1,5,9,10,15,20], arr2 = [2,3,8,13]",
      output: "arr1 = [1,2,3,5,8,9], arr2 = [10,13,15,20]",
      explanation: "Treating both arrays as one logical array of length 10, shrinking gaps of 5, 3, 2, then 1 swap elements into sorted order with zero extra space.",
    },
  },
  whatIsIt: "A way to merge two already-sorted arrays into one combined sorted order without allocating any extra array — everything happens by swapping elements within the two given arrays.",
  whyUseful: "The obvious merge (like Merge Sort's merge step) needs O(n+m) extra space for a temporary array. When memory is tight, this gap method avoids that entirely.",
  howItWorks: [
    "Treat arr1 and arr2 as one logical array of length n+m (indices 0..n-1 in arr1, n..n+m-1 in arr2).",
    "Start with a gap of ⌈(n+m)/2⌉, inspired by Shell Sort.",
    "Compare and swap every pair of elements exactly `gap` apart across the whole logical array.",
    "Shrink the gap (halved, rounding up) and repeat until gap reaches 0.",
  ],
  limitations: ["Slightly slower in practice than a straightforward O(n+m) merge-with-buffer — this technique trades time for space."],
  diagram: `<svg viewBox="0 0 640 200" xmlns="http://www.w3.org/2000/svg" width="100%" style="max-width:640px">
  <defs>
    <marker id="arrow-merge-inplace" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M0,0 L10,5 L0,10 z" fill="var(--accent-cyan)" />
    </marker>
  </defs>
  <text x="320" y="16" font-family="system-ui, sans-serif" font-size="12" fill="var(--text-secondary)" text-anchor="middle">gap = 5: compare position i and i+gap across arr1 and arr2</text>
  <path d="M 99 75 C 180 30, 300 30, 377 75" fill="none" stroke="var(--accent-cyan)" stroke-width="2" marker-end="url(#arrow-merge-inplace)" />
  <text x="238" y="30" font-family="system-ui, sans-serif" font-size="12" fill="var(--accent-cyan)" text-anchor="middle">5 &gt; 2 — swap</text>
  <rect x="20" y="80" width="50" height="50" rx="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="45" y="105" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">1</text>
  <rect x="74" y="80" width="50" height="50" rx="6" fill="var(--accent-cyan)" fill-opacity="0.15" stroke="var(--accent-cyan)" stroke-width="2.5" /><text x="99" y="105" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">5</text>
  <rect x="128" y="80" width="50" height="50" rx="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="153" y="105" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">9</text>
  <rect x="182" y="80" width="50" height="50" rx="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="207" y="105" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">10</text>
  <rect x="236" y="80" width="50" height="50" rx="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="261" y="105" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">15</text>
  <rect x="290" y="80" width="50" height="50" rx="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="315" y="105" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">20</text>
  <line x1="346" y1="70" x2="346" y2="150" stroke="var(--border-subtle)" stroke-width="1.5" stroke-dasharray="4 3" />
  <rect x="352" y="80" width="50" height="50" rx="6" fill="var(--accent-cyan)" fill-opacity="0.15" stroke="var(--accent-cyan)" stroke-width="2.5" /><text x="377" y="105" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">2</text>
  <rect x="406" y="80" width="50" height="50" rx="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="431" y="105" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">3</text>
  <rect x="460" y="80" width="50" height="50" rx="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="485" y="105" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">8</text>
  <rect x="514" y="80" width="50" height="50" rx="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="539" y="105" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">13</text>
  <text x="153" y="148" font-size="10" fill="var(--text-muted)" text-anchor="middle">arr1</text>
  <text x="458" y="148" font-size="10" fill="var(--text-muted)" text-anchor="middle">arr2</text>
  <text x="320" y="178" font-family="system-ui, sans-serif" font-size="12" fill="var(--text-secondary)" text-anchor="middle">after gap passes 5, 3, 2, 1: arr1=[1,2,3,5,8,9], arr2=[10,13,15,20]</text>
</svg>`,
};
