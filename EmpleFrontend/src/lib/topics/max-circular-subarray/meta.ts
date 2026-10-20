import type { LearnInfo } from "@/lib/engine/types";

export const maxCircularLearnInfo: LearnInfo = {
  whatIsIt:
    "An extension of Kadane's Algorithm: find the maximum-sum subarray, but allow the subarray to wrap around from the end of the array back to the start, as if the array were circular.",
  whyUseful:
    "Many real problems are naturally circular (scheduling around a clock, a circular buffer) — this technique reuses Kadane's O(n) approach instead of trying every rotation (O(n²)).",
  howItWorks: [
    "Run a normal Kadane's pass to get the best non-wrapping subarray sum.",
    "Run an inverted Kadane's pass to find the minimum-sum subarray.",
    "The best wrap-around subarray equals total sum minus that minimum subarray (the wrap takes 'everything except the worst contiguous chunk').",
    "The answer is the larger of the two — UNLESS every element is negative, in which case the wrap-around formula breaks down and the plain Kadane's answer is used instead.",
  ],
  limitations: ["The all-negative edge case must be handled explicitly, or the formula incorrectly returns 0 for an empty 'remaining' subarray."],
};
