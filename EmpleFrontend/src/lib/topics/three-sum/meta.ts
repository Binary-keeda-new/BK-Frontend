import type { LearnInfo } from "@/lib/engine/types";

export const threeSumLearnInfo: LearnInfo = {
  whatIsIt: "Find every unique triplet of numbers in an array that sums to zero.",
  whyUseful: "A natural extension of Two Sum — sorting first turns the inner search into a two-pointer scan instead of a nested loop, cutting brute force's O(n³) down to O(n²).",
  howItWorks: [
    "Sort the array.",
    "Fix one element at index i, then two-pointer scan the remainder (left just after i, right at the end).",
    "If the three-way sum is zero, record the triplet and move both pointers inward, skipping over duplicate values to avoid repeat triplets.",
    "If the sum is too small, move left inward (to increase it); if too large, move right inward (to decrease it).",
  ],
  limitations: ["Duplicate-skipping logic is essential for correctness — without it the same triplet would be reported multiple times."],
};
