import type { LearnInfo } from "@/lib/engine/types";

export const trappingRainWaterLearnInfo: LearnInfo = {
  whatIsIt:
    "Given a row of bar heights, compute how much rainwater would be trapped between them after a rainfall.",
  whyUseful:
    "A brute-force solution looks left and right from every bar for its tallest neighbor — O(n²). The two-pointer technique finds the same answer in a single O(n) pass.",
  howItWorks: [
    "Water trapped above any bar is bounded by the SHORTER of the tallest wall to its left and the tallest wall to its right.",
    "Maintain two pointers closing in from both ends, along with the tallest wall seen so far on each side.",
    "Always move the pointer on the side with the smaller running max — that side's trapped amount is now fully determined, because the far wall is guaranteed to be at least as tall.",
    "If the current bar is a new tallest wall on its side, no water sits above it; otherwise, the gap between the wall and the bar is trapped water.",
  ],
  limitations: ["Assumes a 1D row of bars — a 2D 'trapping rain water II' version needs a very different (priority-queue-based) approach."],
};
