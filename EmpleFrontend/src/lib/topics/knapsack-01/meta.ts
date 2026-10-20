import type { LearnInfo } from "@/lib/engine/types";

export const knapsackLearnInfo: LearnInfo = {
  whatIsIt:
    "Given items each with a weight and a value, and a knapsack with a maximum weight capacity, choose a subset of items (each either fully taken or left behind — no splitting) that maximizes total value without exceeding the capacity.",
  whyUseful:
    "It's the foundational 'resource allocation under a budget constraint' problem — the same shape shows up in investment selection, cargo loading, and project selection with a limited budget.",
  howItWorks: [
    "dp[i][w] = the best value achievable using only the first i items, with capacity w.",
    "If item i doesn't fit (its weight > w), it must be excluded: dp[i][w] = dp[i-1][w].",
    "If it does fit, take the better of excluding it (dp[i-1][w]) or including it (its value + dp[i-1][w - its weight]).",
    "dp[n][capacity] is the final answer.",
  ],
  limitations: ["This is the 0/1 variant — items can't be split or taken multiple times. The 'fractional knapsack' (items divisible) and 'unbounded knapsack' (unlimited copies) are different problems with different optimal techniques."],
};
