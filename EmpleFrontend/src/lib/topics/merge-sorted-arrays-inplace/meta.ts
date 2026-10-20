import type { LearnInfo } from "@/lib/engine/types";

export const mergeSortedInplaceLearnInfo: LearnInfo = {
  whatIsIt: "A way to merge two already-sorted arrays into one combined sorted order without allocating any extra array — everything happens by swapping elements within the two given arrays.",
  whyUseful: "The obvious merge (like Merge Sort's merge step) needs O(n+m) extra space for a temporary array. When memory is tight, this gap method avoids that entirely.",
  howItWorks: [
    "Treat arr1 and arr2 as one logical array of length n+m (indices 0..n-1 in arr1, n..n+m-1 in arr2).",
    "Start with a gap of ⌈(n+m)/2⌉, inspired by Shell Sort.",
    "Compare and swap every pair of elements exactly `gap` apart across the whole logical array.",
    "Shrink the gap (halved, rounding up) and repeat until gap reaches 0.",
  ],
  limitations: ["Slightly slower in practice than a straightforward O(n+m) merge-with-buffer — this technique trades time for space."],
};
