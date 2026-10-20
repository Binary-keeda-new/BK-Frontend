import type { LearnInfo } from "@/lib/engine/types";

export const stockBuySellLearnInfo: LearnInfo = {
  whatIsIt:
    "Given a day-by-day stock price history, find the maximum profit from a single buy followed by a single later sell.",
  whyUseful:
    "A brute-force check of every (buy day, sell day) pair costs O(n²). This one-pass approach finds the same answer in O(n) by never needing to look backward.",
  howItWorks: [
    "Scan left to right, tracking the lowest price seen so far — that's always the best possible buy day up to this point.",
    "At each day, compute the profit if sold today against that running minimum.",
    "Keep the best profit seen across the whole scan.",
    "After checking, update the running minimum if today's price is even lower.",
  ],
  limitations: ["Models exactly one buy and one sell — a different (still greedy) approach is needed if unlimited transactions are allowed."],
};
