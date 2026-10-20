import type { LearnInfo } from "@/lib/engine/types";

export const twoSumLearnInfo: LearnInfo = {
  whatIsIt: "Given an array and a target sum, find the indices of two numbers that add up to the target.",
  whyUseful: "One of the most common interview questions — it's a clean demonstration of trading space for time: a hash map turns an O(n²) brute-force search into a single O(n) pass.",
  howItWorks: [
    "Walk the array once. At each number, compute its complement (target − number).",
    "Check whether that complement has already been seen — if so, those two indices are the answer.",
    "Otherwise, remember the current number and its index, and keep going.",
  ],
  limitations: ["Assumes exactly one valid pair exists (or that the first found pair is acceptable); doesn't enumerate every possible pair."],
};
