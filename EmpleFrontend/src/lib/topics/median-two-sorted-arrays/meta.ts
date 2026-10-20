import type { LearnInfo } from "@/lib/engine/types";

export const medianLearnInfo: LearnInfo = {
  whatIsIt:
    "Given two already-sorted arrays, find the median of all their elements combined — without necessarily merging them into one explicit array.",
  whyUseful:
    "It's a classic interview question precisely because the \"obvious\" solution (merge, then index into the middle) is easy to understand but not optimal, and the optimal solution (binary search on the partition point) is a genuinely clever technique worth knowing exists.",
  howItWorks: [
    "Merge the two sorted arrays the same way Merge Sort's merge step works: repeatedly take the smaller of the two fronts.",
    "Once merged, the median is the middle element (odd total count) or the average of the two middle elements (even total count).",
  ],
  limitations: [
    "This merge-based approach is O(m + n) time and O(m + n) extra space — correct and easy to follow, but not optimal.",
    "The textbook-optimal solution achieves O(log(min(m, n))) time and O(1) extra space by binary-searching for the correct partition directly, never merging at all — a significantly trickier technique not shown in this visualizer.",
  ],
};
