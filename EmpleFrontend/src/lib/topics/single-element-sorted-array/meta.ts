import type { LearnInfo } from "@/lib/engine/types";

export const singleElementLearnInfo: LearnInfo = {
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
};
