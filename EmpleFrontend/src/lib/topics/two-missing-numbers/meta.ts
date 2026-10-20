import type { LearnInfo } from "@/lib/engine/types";

export const twoMissingLearnInfo: LearnInfo = {
  whatIsIt:
    "Given an array holding the numbers 1 through n with exactly TWO numbers removed, find both of them.",
  whyUseful:
    "It extends the single-missing-number XOR trick with one clever extra step — a great example of using a bit trick (isolating one differing bit) to split a problem in two.",
  howItWorks: [
    "XOR every number 1..n together with every array element. Every number that's present cancels out (appears twice); only the two missing numbers x and y remain, XORed together.",
    "Since x ≠ y, they differ in at least one bit. Isolate any one such bit using `diff & (-diff)` — the rightmost set bit of x^y.",
    "Split every number from 1..n and every array element into two groups based on whether that bit is set. x and y land in different groups by construction.",
    "XOR each group separately — within a group, every present number still cancels out, leaving just x in one group and y in the other.",
  ],
  limitations: ["Requires exactly two missing numbers from a known contiguous range 1..n — a different technique is needed for an arbitrary unsorted set of missing values."],
};
