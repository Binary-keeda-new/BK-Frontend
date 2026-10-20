import type { ExecutionStep, ExecutionTrace, OperationDef } from "@/lib/engine/types";
import type { KnapsackState, KnapsackInput } from "./types";

function cloneDp(dp: (number | null)[][]): (number | null)[][] {
  return dp.map((row) => [...row]);
}

function step(
  weights: number[],
  values: number[],
  capacity: number,
  dp: (number | null)[][],
  activeCell: [number, number] | null,
  included: boolean | null,
  tag: string,
  explanation: string,
  isFinal = false
): ExecutionStep<KnapsackState> {
  return { state: { weights: [...weights], values: [...values], capacity, dp: cloneDp(dp), activeCell, included }, tag, explanation, isFinal };
}

export function runKnapsack(input: KnapsackInput): ExecutionTrace<KnapsackState> {
  const { weights, values, capacity } = input;
  const n = weights.length;
  const steps: ExecutionStep<KnapsackState>[] = [];

  const dp: (number | null)[][] = Array.from({ length: n + 1 }, () => new Array<number | null>(capacity + 1).fill(null));
  for (let w = 0; w <= capacity; w++) dp[0][w] = 0;
  steps.push(step(weights, values, capacity, dp, null, null, "base-case", "With zero items available, the best value at any capacity is 0."));

  for (let i = 1; i <= n; i++) {
    for (let w = 0; w <= capacity; w++) {
      const fits = weights[i - 1] <= w;
      steps.push(
        step(
          weights,
          values,
          capacity,
          dp,
          [i, w],
          null,
          "consider",
          fits
            ? `Item ${i} (weight ${weights[i - 1]}, value ${values[i - 1]}) fits in capacity ${w} — compare including it vs. excluding it.`
            : `Item ${i} (weight ${weights[i - 1]}) doesn't fit in capacity ${w} — it must be excluded.`
        )
      );
      let included: boolean;
      if (fits) {
        const withItem = values[i - 1] + (dp[i - 1][w - weights[i - 1]] as number);
        const withoutItem = dp[i - 1][w] as number;
        included = withItem > withoutItem;
        dp[i][w] = Math.max(withItem, withoutItem);
      } else {
        included = false;
        dp[i][w] = dp[i - 1][w];
      }
      steps.push(
        step(weights, values, capacity, dp, [i, w], included, "fill", `dp[${i}][${w}] = ${dp[i][w]}${fits ? (included ? " (include item)" : " (exclude item)") : ""}.`)
      );
    }
  }

  steps.push(step(weights, values, capacity, dp, [n, capacity], null, "done", `Maximum value achievable with capacity ${capacity} = ${dp[n][capacity]}.`, true));
  return { operationLabel: "Compute Knapsack", steps };
}

export const knapsackOperation: OperationDef<KnapsackInput, KnapsackState> = {
  id: "compute",
  label: "Compute Knapsack",
  description:
    "For each item and each capacity, decide whether including the item (if it fits) beats excluding it — fill the table bottom-up.",
  run: runKnapsack,
  complexity: {
    time: { single: "O(items × capacity)" },
    space: "O(items × capacity) — reducible to O(capacity) with a rolling 1D array, iterated capacity-descending",
  },
  sourceByLanguage: {
    cpp: {
      code: `int knapsack(vector<int>& weights, vector<int>& values, int capacity) {
    int n = weights.size();
    vector<vector<int>> dp(n + 1, vector<int>(capacity + 1, 0));
    for (int i = 1; i <= n; i++) {
        for (int w = 0; w <= capacity; w++) {
            if (weights[i - 1] <= w) {
                dp[i][w] = max(values[i - 1] + dp[i - 1][w - weights[i - 1]], dp[i - 1][w]);
            } else {
                dp[i][w] = dp[i - 1][w];
            }
        }
    }
    return dp[n][capacity];
}`,
      lineMap: { "base-case": 3, consider: 6, fill: 7, done: 13 },
    },
    python: {
      code: `def knapsack(weights, values, capacity):
    n = len(weights)
    dp = [[0] * (capacity + 1) for _ in range(n + 1)]
    for i in range(1, n + 1):
        for w in range(capacity + 1):
            if weights[i - 1] <= w:
                dp[i][w] = max(values[i - 1] + dp[i - 1][w - weights[i - 1]], dp[i - 1][w])
            else:
                dp[i][w] = dp[i - 1][w]
    return dp[n][capacity]`,
      lineMap: { "base-case": 3, consider: 6, fill: 7, done: 10 },
    },
    java: {
      code: `int knapsack(int[] weights, int[] values, int capacity) {
    int n = weights.length;
    int[][] dp = new int[n + 1][capacity + 1];
    for (int i = 1; i <= n; i++) {
        for (int w = 0; w <= capacity; w++) {
            if (weights[i - 1] <= w) {
                dp[i][w] = Math.max(values[i - 1] + dp[i - 1][w - weights[i - 1]], dp[i - 1][w]);
            } else {
                dp[i][w] = dp[i - 1][w];
            }
        }
    }
    return dp[n][capacity];
}`,
      lineMap: { "base-case": 3, consider: 6, fill: 7, done: 13 },
    },
    c: {
      code: `int knapsack(int weights[], int values[], int n, int capacity) {
    int dp[n + 1][capacity + 1];
    for (int w = 0; w <= capacity; w++) dp[0][w] = 0;
    for (int i = 1; i <= n; i++) {
        for (int w = 0; w <= capacity; w++) {
            if (weights[i - 1] <= w) {
                int included = values[i - 1] + dp[i - 1][w - weights[i - 1]];
                int excluded = dp[i - 1][w];
                dp[i][w] = included > excluded ? included : excluded;
            } else {
                dp[i][w] = dp[i - 1][w];
            }
        }
    }
    return dp[n][capacity];
}`,
      lineMap: { "base-case": 3, consider: 6, fill: 9, done: 15 },
    },
  },
};
