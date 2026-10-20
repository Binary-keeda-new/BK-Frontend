import type { LearnInfo } from "@/lib/engine/types";

export const slidingWindowLearnInfo: LearnInfo = {
  whatIsIt:
    "The sliding window technique maintains a contiguous range of fixed size over an array and moves it one step at a time, updating the running result incrementally instead of recomputing it from scratch.",
  whyUseful:
    "It turns many O(n·k) brute-force problems (like 'find every window's sum') into O(n), by reusing work from the previous window.",
  howItWorks: [
    "Compute the sum of the first k elements directly — this is the first window.",
    "To move the window one step right, subtract the element leaving on the left and add the element entering on the right.",
    "Repeat until the window reaches the end of the array.",
  ],
  limitations: ["This fixed-size version assumes k is known in advance and k ≤ array length."],
};
