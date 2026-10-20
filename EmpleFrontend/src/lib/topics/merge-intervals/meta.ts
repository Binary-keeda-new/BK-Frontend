import type { LearnInfo } from "@/lib/engine/types";

export const mergeIntervalsLearnInfo: LearnInfo = {
  whatIsIt: "Given a list of [start, end] intervals, collapse any that overlap or touch into the smallest equivalent set of non-overlapping intervals.",
  whyUseful: "Scheduling, calendar merging, and range-compression problems all reduce to this — e.g. merging a list of busy time slots into contiguous blocks.",
  howItWorks: [
    "Sort the intervals by their start value.",
    "Walk through them once, keeping a 'last merged' interval.",
    "If the next interval starts before (or exactly at) the last merged interval's end, extend that interval's end; otherwise start a new merged interval.",
  ],
  limitations: ["Requires a sort first (O(n log n)); without pre-sorted input, this can't be done in a single O(n) pass."],
};
