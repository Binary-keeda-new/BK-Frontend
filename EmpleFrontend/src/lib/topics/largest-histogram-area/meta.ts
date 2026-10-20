import type { LearnInfo } from "@/lib/engine/types";

export const largestHistogramAreaLearnInfo: LearnInfo = {
  whatIsIt:
    "Given a histogram (a row of bars with given heights), find the area of the largest rectangle that fits entirely under the bars.",
  whyUseful:
    "A brute-force approach checks every pair of bars as a rectangle's edges (O(n²)). A monotonic stack finds the answer in O(n) by processing each bar's 'disqualification' exactly once — a core technique that generalizes to many other stack-based range problems.",
  howItWorks: [
    "Keep a stack of bar indices with increasing heights.",
    "When a shorter (or equal) bar arrives, it means every taller bar still on the stack can't extend any further right — pop them one at a time.",
    "Each popped bar's rectangle width spans from just after the new stack top to just before the current bar; its area is height × width.",
    "A virtual height-0 bar appended at the very end forces every remaining bar on the stack to be popped and priced out.",
  ],
  limitations: ["Assumes non-negative bar heights; a height of 0 effectively ends any rectangle through that position."],
};
