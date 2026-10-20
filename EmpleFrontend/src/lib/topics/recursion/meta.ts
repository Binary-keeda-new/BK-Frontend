import type { LearnInfo } from "@/lib/engine/types";

export const recursionLearnInfo: LearnInfo = {
  whatIsIt:
    "Recursion is a function calling itself with a smaller or simpler version of its original input, until a 'base case' is reached that can be answered directly without another call.",
  whyUseful:
    "Many problems are naturally defined in terms of smaller versions of themselves — tree and graph traversal, divide-and-conquer algorithms like Merge Sort, and mathematical definitions like factorial all read more directly as recursion than as an explicit loop.",
  howItWorks: [
    "Each call gets its own stack frame holding that call's local variables (here, just n).",
    "Calls keep stacking up until the base case (n ≤ 1) is hit and returns immediately.",
    "Each waiting frame then computes its result from the value its child call returned, and pops off the stack.",
    "The outermost call's result, once computed, is the final answer.",
  ],
  limitations: [
    "Each active call needs its own stack frame — deep recursion (large n) uses O(n) memory and can overflow the call stack.",
    "An equivalent loop solves factorial in O(1) space; recursion is often clearer to read but not always cheaper to run.",
  ],
};
