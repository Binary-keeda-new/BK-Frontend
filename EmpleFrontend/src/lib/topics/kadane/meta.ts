import type { LearnInfo } from "@/lib/engine/types";

export const kadaneLearnInfo: LearnInfo = {
  whatIsIt:
    "Kadane's Algorithm finds the contiguous subarray with the largest possible sum, in a single pass over the array, even when the array contains negative numbers.",
  whyUseful:
    "A brute-force search over every possible subarray takes O(n²). Kadane's algorithm solves the same problem in O(n) using dynamic programming.",
  howItWorks: [
    "Track the best sum of a subarray that ends exactly at the current index (`currentSum`).",
    "At each new element, decide: extend the current subarray (currentSum + arr[i]) or start fresh at this element (arr[i]) — pick whichever is larger.",
    "Track the best sum seen anywhere so far (`bestSum`) and the indices that achieve it.",
  ],
  limitations: [
    "Undefined for an empty array — this visualizer reports an error rather than silently returning 0, since there's no subarray to speak of.",
  ],
};
