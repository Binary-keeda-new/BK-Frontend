import type { LearnInfo } from "@/lib/engine/types";

export const mergeKSortedLearnInfo: LearnInfo = {
  problemStatement: {
    description:
      "You are given k arrays, each already sorted in non-decreasing order. Merge all of them into a single array that contains every element from every input array, sorted in non-decreasing order.",
    constraints: [
      "1 <= k <= 4 (kept small here so the heap stays readable)",
      "0 <= length of each array <= 10",
      "Each individual input array is already sorted in non-decreasing order.",
      "-1000 <= element value <= 1000",
      "Arrays may have different lengths, and an array may be empty.",
    ],
    example: {
      input: "arrays = [[1, 4, 7], [2, 5, 8], [3, 6, 9]]",
      output: "[1, 2, 3, 4, 5, 6, 7, 8, 9]",
      explanation:
        "A min-heap seeded with the first element of each array (1, 2, 3) always exposes the smallest 'current' candidate; popping it and pushing that array's next element reproduces the fully merged, sorted order.",
    },
  },
  whatIsIt:
    "Given k already-sorted arrays, merge them into one fully sorted array, using a min-heap to always know which of the k 'current' elements is smallest.",
  whyUseful:
    "It generalizes the two-array merge step from Merge Sort to k arrays efficiently — used in external sorting (merging sorted chunks too large for memory) and merging sorted results from multiple sources (e.g. combining paginated, pre-sorted database results).",
  howItWorks: [
    "Seed a min-heap with the first element of each of the k arrays, tagged with which array (and which position) it came from.",
    "Repeatedly extract the minimum from the heap — it's the next element of the final merged output.",
    "Push the NEXT element from that same source array onto the heap (if any remain).",
    "Repeat until the heap is empty — every element from every array has been output in sorted order.",
  ],
  limitations: ["Needs all k arrays already individually sorted — this technique merges, it doesn't sort unsorted input."],
  diagram: `<svg viewBox="0 0 640 230" xmlns="http://www.w3.org/2000/svg" width="100%" style="max-width:640px">
  <text x="20" y="20" font-family="system-ui, sans-serif" font-size="12" fill="var(--text-secondary)">Three sorted arrays — the smallest head (1) is popped from the heap</text>
  <text x="10" y="60" font-family="system-ui, sans-serif" font-size="11" fill="var(--text-muted)">Array 0</text>
  <rect x="40" y="42" width="40" height="32" rx="4" fill="var(--bg-panel)" stroke="var(--accent-cyan)" stroke-width="2.5" />
  <text x="60" y="58" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">1</text>
  <rect x="90" y="42" width="40" height="32" rx="4" fill="var(--bg-panel)" stroke="var(--border-subtle)" />
  <text x="110" y="58" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">4</text>
  <rect x="140" y="42" width="40" height="32" rx="4" fill="var(--bg-panel)" stroke="var(--border-subtle)" />
  <text x="160" y="58" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">7</text>
  <text x="10" y="110" font-family="system-ui, sans-serif" font-size="11" fill="var(--text-muted)">Array 1</text>
  <rect x="40" y="92" width="40" height="32" rx="4" fill="var(--bg-panel)" stroke="var(--border-subtle)" />
  <text x="60" y="108" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">2</text>
  <rect x="90" y="92" width="40" height="32" rx="4" fill="var(--bg-panel)" stroke="var(--border-subtle)" />
  <text x="110" y="108" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">5</text>
  <rect x="140" y="92" width="40" height="32" rx="4" fill="var(--bg-panel)" stroke="var(--border-subtle)" />
  <text x="160" y="108" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">8</text>
  <text x="10" y="160" font-family="system-ui, sans-serif" font-size="11" fill="var(--text-muted)">Array 2</text>
  <rect x="40" y="142" width="40" height="32" rx="4" fill="var(--bg-panel)" stroke="var(--border-subtle)" />
  <text x="60" y="158" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">3</text>
  <rect x="90" y="142" width="40" height="32" rx="4" fill="var(--bg-panel)" stroke="var(--border-subtle)" />
  <text x="110" y="158" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">6</text>
  <rect x="140" y="142" width="40" height="32" rx="4" fill="var(--bg-panel)" stroke="var(--border-subtle)" />
  <text x="160" y="158" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">9</text>
  <line x1="80" y1="58" x2="330" y2="90" stroke="var(--accent-cyan)" stroke-width="2.5" />
  <line x1="80" y1="108" x2="330" y2="90" stroke="var(--border-subtle)" stroke-width="1.5" />
  <line x1="80" y1="158" x2="330" y2="90" stroke="var(--border-subtle)" stroke-width="1.5" />
  <circle cx="330" cy="90" r="22" fill="var(--bg-panel)" stroke="var(--accent-cyan)" stroke-width="2.5" />
  <text x="330" y="90" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">min=1</text>
  <text x="330" y="124" font-family="system-ui, sans-serif" font-size="11" fill="var(--text-muted)" text-anchor="middle">min-heap root</text>
  <line x1="352" y1="90" x2="420" y2="90" stroke="var(--accent-cyan)" stroke-width="2.5" />
  <rect x="430" y="74" width="40" height="32" rx="4" fill="var(--accent-green)" fill-opacity="0.25" stroke="var(--accent-green)" stroke-width="1.5" />
  <text x="450" y="90" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">1</text>
  <text x="450" y="124" font-family="system-ui, sans-serif" font-size="11" fill="var(--text-muted)" text-anchor="middle">merged output</text>
  <text x="450" y="60" font-family="system-ui, sans-serif" font-size="11" fill="var(--text-muted)" text-anchor="middle">next: push 4 from Array 0</text>
</svg>`,
};
