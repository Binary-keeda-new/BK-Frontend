import type { LearnInfo } from "@/lib/engine/types";

export const removeDuplicatesLearnInfo: LearnInfo = {
  whatIsIt:
    "Given a sorted array with duplicate values, rearrange it in place so the unique values occupy the front, and report how many there are.",
  whyUseful:
    "Because the array is sorted, duplicates are always adjacent — a two-pointer scan removes them in one O(n) pass with no extra memory, instead of needing a hash set.",
  howItWorks: [
    "A slow pointer marks the end of the 'unique values so far' region.",
    "A fast pointer scans ahead, looking for the next value different from arr[slow].",
    "When it finds one, slow advances by one and that new value is written there.",
    "After the scan, indices [0, slow] hold every unique value, in order.",
  ],
  limitations: ["Requires the input to already be sorted — this technique doesn't work on an unsorted array."],
};
