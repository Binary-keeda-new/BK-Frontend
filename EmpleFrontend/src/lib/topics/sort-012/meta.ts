import type { LearnInfo } from "@/lib/engine/types";

export const sort012LearnInfo: LearnInfo = {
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
};
