import type { LearnInfo } from "@/lib/engine/types";

export const prefixSumLearnInfo: LearnInfo = {
  whatIsIt:
    "A prefix sum array stores, at each index i, the running total of all elements from the start of the array up to i. Once built, it answers any range-sum query in constant time.",
  whyUseful:
    "Without it, summing a range [left, right] takes O(n) per query. With it, the same query is O(1) — a huge win when there are many queries on the same array.",
  howItWorks: [
    "prefix[0] = arr[0].",
    "prefix[i] = prefix[i-1] + arr[i] for every later index.",
    "The sum of range [left, right] equals prefix[right] - prefix[left-1] (or just prefix[right] when left is 0).",
  ],
  limitations: ["Rebuilding is required after the underlying array changes — the prefix array doesn't update itself."],
};
