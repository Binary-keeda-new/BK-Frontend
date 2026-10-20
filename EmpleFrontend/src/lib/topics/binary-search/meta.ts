import type { LearnInfo } from "@/lib/engine/types";

export const binarySearchLearnInfo: LearnInfo = {
  whatIsIt:
    "Binary Search finds a target value in a sorted array by repeatedly comparing it to the middle element and discarding the half of the array that cannot contain it.",
  whyUseful:
    "It turns an O(n) linear scan into an O(log n) search — for an array of a million elements, that's about 20 comparisons instead of up to a million.",
  howItWorks: [
    "Maintain a search window [left, right], initially the whole array.",
    "Compute mid = left + (right - left) / 2.",
    "If arr[mid] equals the target, it's found.",
    "If arr[mid] is smaller, the target must be to the right — move left = mid + 1.",
    "If arr[mid] is larger, the target must be to the left — move right = mid - 1.",
    "Repeat until the window is empty (left > right), meaning the target isn't present.",
  ],
  limitations: ["The array must already be sorted — binary search on unsorted data gives incorrect results."],
};
