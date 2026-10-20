import type { ExecutionStep, ExecutionTrace, OperationDef } from "@/lib/engine/types";
import type { MinCoinsState, MinCoinsInput } from "./types";

function step(
  coins: number[],
  target: number,
  dp: (number | null)[],
  activeIndex: number | null,
  consideredCoin: number | null,
  tag: string,
  explanation: string,
  isFinal = false
): ExecutionStep<MinCoinsState> {
  return {
    state: { coins: [...coins], target, dp: [...dp], activeIndex, consideredCoin },
    tag,
    explanation,
    isFinal,
  };
}

export function runMinCoins(input: MinCoinsInput): ExecutionTrace<MinCoinsState> {
  const { coins, target } = input;
  const steps: ExecutionStep<MinCoinsState>[] = [];

  if (target < 0 || coins.some((c) => c <= 0)) {
    steps.push(step(coins, target, [], null, null, "error", "Target must be non-negative and every coin must be a positive value.", true));
    return { operationLabel: "Compute", steps };
  }

  const dp: (number | null)[] = new Array(target + 1).fill(null);
  dp[0] = 0;
  steps.push(step(coins, target, dp, 0, null, "base-case", "dp[0] = 0 — zero coins are needed to make amount 0."));

  for (let i = 1; i <= target; i++) {
    let best: number | null = null;
    for (const c of coins) {
      const usable = c <= i && dp[i - c] !== null;
      steps.push(
        step(
          coins,
          target,
          dp,
          i,
          c,
          "consider",
          usable
            ? `Considering coin ${c} for amount ${i}: dp[${i - c}] + 1 = ${dp[i - c]} + 1 = ${(dp[i - c] as number) + 1}.`
            : `Coin ${c} isn't usable here (too large, or dp[${i - c}] is unreachable).`
        )
      );
      if (usable) {
        const candidate = (dp[i - c] as number) + 1;
        if (best === null || candidate < best) best = candidate;
      }
    }
    dp[i] = best;
    steps.push(
      step(coins, target, dp, i, null, "fill", `dp[${i}] = ${best === null ? "∞ (unreachable with these coins)" : best}.`)
    );
  }

  const result = dp[target];
  steps.push(
    step(
      coins,
      target,
      dp,
      target,
      null,
      "done",
      result === null
        ? `${target} cannot be made with these coins.`
        : `Minimum coins to make ${target} = ${result}.`,
      true
    )
  );

  return { operationLabel: "Compute", steps };
}

export const minCoinsOperation: OperationDef<MinCoinsInput, MinCoinsState> = {
  id: "compute",
  label: "Compute",
  description:
    "Fill a table bottom-up: dp[i] is the fewest coins that make amount i, built from smaller already-solved amounts.",
  run: runMinCoins,
  complexity: {
    time: { single: "O(target × coins)" },
    space: "O(target)",
    notes: [
      "Greedy (always take the largest coin that fits) fails for non-canonical coin systems — e.g. coins [1,3,4] targeting 6: greedy picks 4+1+1 (3 coins), but the optimal answer is 3+3 (2 coins). Dynamic programming always finds the true optimum.",
    ],
  },
  sourceByLanguage: {
    cpp: {
      code: `int minCoins(vector<int>& coins, int target) {
    vector<int> dp(target + 1, INT_MAX);
    dp[0] = 0;
    for (int i = 1; i <= target; i++) {
        for (int c : coins) {
            if (c <= i && dp[i - c] != INT_MAX) {
                dp[i] = min(dp[i], dp[i - c] + 1);
            }
        }
    }
    return dp[target] == INT_MAX ? -1 : dp[target];
}`,
      lineMap: { "base-case": 3, consider: 6, fill: 7, done: 11 },
    },
    python: {
      code: `def min_coins(coins, target):
    dp = [None] * (target + 1)
    dp[0] = 0
    for i in range(1, target + 1):
        for c in coins:
            if c <= i and dp[i - c] is not None:
                if dp[i] is None or dp[i - c] + 1 < dp[i]:
                    dp[i] = dp[i - c] + 1
    return dp[target] if dp[target] is not None else -1`,
      lineMap: { "base-case": 3, consider: 6, fill: 8, done: 9 },
    },
    java: {
      code: `int minCoins(int[] coins, int target) {
    int[] dp = new int[target + 1];
    Arrays.fill(dp, Integer.MAX_VALUE);
    dp[0] = 0;
    for (int i = 1; i <= target; i++) {
        for (int c : coins) {
            if (c <= i && dp[i - c] != Integer.MAX_VALUE) {
                dp[i] = Math.min(dp[i], dp[i - c] + 1);
            }
        }
    }
    return dp[target] == Integer.MAX_VALUE ? -1 : dp[target];
}`,
      lineMap: { "base-case": 4, consider: 7, fill: 8, done: 12 },
    },
    c: {
      code: `int minCoins(int coins[], int numCoins, int target) {
    int dp[target + 1];
    for (int i = 0; i <= target; i++) dp[i] = -1;
    dp[0] = 0;
    for (int i = 1; i <= target; i++) {
        for (int j = 0; j < numCoins; j++) {
            int c = coins[j];
            if (c <= i && dp[i - c] != -1) {
                if (dp[i] == -1 || dp[i - c] + 1 < dp[i]) {
                    dp[i] = dp[i - c] + 1;
                }
            }
        }
    }
    return dp[target];
}`,
      lineMap: { "base-case": 4, consider: 8, fill: 10, done: 15 },
    },
  },
};
