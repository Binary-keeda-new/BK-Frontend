import type { LearnInfo } from "@/lib/engine/types";

export const mergeKSortedLearnInfo: LearnInfo = {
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
};
