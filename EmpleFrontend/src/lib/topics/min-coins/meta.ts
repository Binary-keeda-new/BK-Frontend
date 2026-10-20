import type { LearnInfo } from "@/lib/engine/types";

export const minCoinsLearnInfo: LearnInfo = {
  whatIsIt:
    "Given a set of coin denominations and a target amount, find the minimum number of coins needed to make exactly that amount.",
  whyUseful:
    "It's the canonical example of when dynamic programming beats greedy: greedy picks the largest coin that fits at each step, but that's only optimal for 'canonical' coin systems (like real-world currency). DP always finds the true minimum, for any set of denominations.",
  howItWorks: [
    "This problem has optimal substructure (the best way to make amount i depends only on the best ways to make smaller amounts) and overlapping subproblems (many larger amounts reuse the same smaller amounts) — the two properties that make dynamic programming applicable.",
    "Build a table dp[0..target], where dp[0] = 0 (zero coins for zero amount).",
    "For each amount i from 1 to target, try every coin c ≤ i: if dp[i-c] is known, dp[i] = min(dp[i], dp[i-c] + 1).",
    "dp[target] is the answer — or unreachable if it stays undefined.",
  ],
  limitations: ["Assumes unlimited supply of each coin denomination (unbounded knapsack style) — a limited-supply variant needs a different table shape."],
};
