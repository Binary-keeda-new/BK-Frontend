import type { ExecutionStep, ExecutionTrace, OperationDef } from "@/lib/engine/types";
import type { KadaneState, KadaneInput } from "./types";

function step(
  array: number[],
  tag: string,
  explanation: string,
  fields: Omit<KadaneState, "array">,
  isFinal = false
): ExecutionStep<KadaneState> {
  return { state: { array: [...array], ...fields }, tag, explanation, isFinal };
}

export function runKadane(input: KadaneInput): ExecutionTrace<KadaneState> {
  const arr = input.array;
  const n = arr.length;
  const steps: ExecutionStep<KadaneState>[] = [];

  if (n === 0) {
    steps.push(
      step(arr, "error", "The array is empty — there is no subarray, so a maximum subarray sum is undefined.", {
        currentStart: 0, currentEnd: -1, currentSum: 0, bestStart: 0, bestEnd: -1, bestSum: 0, activeIndex: null, decision: null,
      }, true)
    );
    return { operationLabel: "Kadane's Algorithm", steps };
  }

  let currentSum = arr[0];
  let currentStart = 0;
  let currentEnd = 0;
  let bestSum = arr[0];
  let bestStart = 0;
  let bestEnd = 0;

  steps.push(
    step(arr, "start", `Initialize: current subarray = [${arr[0]}], sum = ${arr[0]}. Best so far: ${bestSum}.`, {
      currentStart, currentEnd, currentSum, bestStart, bestEnd, bestSum, activeIndex: 0, decision: null,
    })
  );

  for (let i = 1; i < n; i++) {
    const extended = currentSum + arr[i];
    steps.push(
      step(arr, "compare", `At index ${i} (value ${arr[i]}): extending gives ${currentSum} + ${arr[i]} = ${extended}; starting fresh gives ${arr[i]}.`, {
        currentStart, currentEnd, currentSum, bestStart, bestEnd, bestSum, activeIndex: i, decision: null,
      })
    );

    if (extended >= arr[i]) {
      currentSum = extended;
      currentEnd = i;
      steps.push(
        step(arr, "extend", `${extended} ≥ ${arr[i]} — extend the current subarray to include index ${i}.`, {
          currentStart, currentEnd, currentSum, bestStart, bestEnd, bestSum, activeIndex: i, decision: "extend",
        })
      );
    } else {
      currentSum = arr[i];
      currentStart = i;
      currentEnd = i;
      steps.push(
        step(arr, "restart", `${arr[i]} > ${extended} — start a new subarray at index ${i}.`, {
          currentStart, currentEnd, currentSum, bestStart, bestEnd, bestSum, activeIndex: i, decision: "restart",
        })
      );
    }

    if (currentSum > bestSum) {
      bestSum = currentSum;
      bestStart = currentStart;
      bestEnd = currentEnd;
      steps.push(
        step(arr, "update-best", `New best sum found: ${bestSum}, from index ${bestStart} to ${bestEnd}.`, {
          currentStart, currentEnd, currentSum, bestStart, bestEnd, bestSum, activeIndex: i, decision: null,
        })
      );
    }
  }

  steps.push(
    step(
      arr,
      "done",
      `Maximum subarray sum is ${bestSum}, from index ${bestStart} to ${bestEnd} → [${arr.slice(bestStart, bestEnd + 1).join(", ")}].`,
      { currentStart, currentEnd, currentSum, bestStart, bestEnd, bestSum, activeIndex: null, decision: null },
      true
    )
  );

  return { operationLabel: "Kadane's Algorithm", steps };
}

export const kadaneOperation: OperationDef<KadaneInput, KadaneState> = {
  id: "kadane",
  label: "Find Maximum Subarray",
  description:
    "Scan the array once, tracking the best sum of a subarray ending at each position. At every step, either extend the current subarray or restart from the current element — whichever gives a larger sum.",
  run: runKadane,
  complexity: {
    time: { single: "O(n) — a single pass" },
    space: "O(1)",
    notes: [
      "Empty-input convention: this visualizer reports an error for an empty array, since there is no subarray to sum.",
    ],
  },
  sourceByLanguage: {
    cpp: {
      code: `#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;

int maxSubarraySum(vector<int>& arr);

int main() {
    vector<int> arr = {-2, 1, -3, 4, -1, 2, 1, -5, 4};
    cout << maxSubarraySum(arr) << endl;
    return 0;
}

int maxSubarraySum(vector<int>& arr) {
    int currentSum = arr[0];
    int bestSum = arr[0];
    for (int i = 1; i < (int)arr.size(); i++) {
        currentSum = max(arr[i], currentSum + arr[i]);
        bestSum = max(bestSum, currentSum);
    }
    return bestSum;
}`,
      lineMap: { start: 8, compare: 18, extend: 18, restart: 18, "update-best": 19, done: 21 },
    },
    python: {
      code: `def max_subarray_sum(arr):
    current_sum = arr[0]
    best_sum = arr[0]
    for i in range(1, len(arr)):
        current_sum = max(arr[i], current_sum + arr[i])
        best_sum = max(best_sum, current_sum)
    return best_sum`,
      lineMap: { start: 2, compare: 5, extend: 5, restart: 5, "update-best": 6, done: 7 },
    },
    java: {
      code: `public class Main {
    public static void main(String[] args) {
        int[] arr = {-2, 1, -3, 4, -1, 2, 1, -5, 4};
        System.out.println(maxSubarraySum(arr));
    }

    static int maxSubarraySum(int[] arr) {
        int currentSum = arr[0];
        int bestSum = arr[0];
        for (int i = 1; i < arr.length; i++) {
            currentSum = Math.max(arr[i], currentSum + arr[i]);
            bestSum = Math.max(bestSum, currentSum);
        }
        return bestSum;
    }
}`,
      lineMap: { start: 2, compare: 11, extend: 11, restart: 11, "update-best": 12, done: 14 },
    },
    c: {
      code: `#include <stdio.h>

int maxSubarraySum(int arr[], int n);

int main() {
    int arr[] = {-2, 1, -3, 4, -1, 2, 1, -5, 4};
    int n = 9;
    printf("%d\\n", maxSubarraySum(arr, n));
    return 0;
}

int maxSubarraySum(int arr[], int n) {
    int currentSum = arr[0];
    int bestSum = arr[0];
    for (int i = 1; i < n; i++) {
        currentSum = (arr[i] > currentSum + arr[i]) ? arr[i] : currentSum + arr[i];
        if (currentSum > bestSum) bestSum = currentSum;
    }
    return bestSum;
}`,
      lineMap: { start: 5, compare: 16, extend: 16, restart: 16, "update-best": 17, done: 19 },
    },
  },
};
