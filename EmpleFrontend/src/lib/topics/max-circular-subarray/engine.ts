import type { ExecutionStep, ExecutionTrace, OperationDef } from "@/lib/engine/types";
import type { MaxCircularState, MaxCircularInput } from "./types";

function step(s: Omit<MaxCircularState, "array">, array: number[], tag: string, explanation: string, isFinal = false): ExecutionStep<MaxCircularState> {
  return { state: { ...s, array: [...array] }, tag, explanation, isFinal };
}

function kadaneMax(arr: number[]): number {
  let cur = arr[0];
  let best = arr[0];
  for (let i = 1; i < arr.length; i++) {
    cur = Math.max(arr[i], cur + arr[i]);
    best = Math.max(best, cur);
  }
  return best;
}

function kadaneMin(arr: number[]): number {
  let cur = arr[0];
  let best = arr[0];
  for (let i = 1; i < arr.length; i++) {
    cur = Math.min(arr[i], cur + arr[i]);
    best = Math.min(best, cur);
  }
  return best;
}

export function runMaxCircular(input: MaxCircularInput): ExecutionTrace<MaxCircularState> {
  const arr = input.array;
  const steps: ExecutionStep<MaxCircularState>[] = [];

  if (arr.length === 0) {
    steps.push(
      step({ phase: "done", currentStart: 0, currentEnd: -1, currentSum: 0, bestSum: 0, activeIndex: null, normalMax: null, minSubarray: null, totalSum: null, result: null }, arr, "error", "The array is empty.", true)
    );
    return { operationLabel: "Maximum Circular Subarray Sum", steps };
  }

  steps.push(
    step({ phase: "normal", currentStart: 0, currentEnd: 0, currentSum: arr[0], bestSum: arr[0], activeIndex: 0, normalMax: null, minSubarray: null, totalSum: null, result: null }, arr, "start", `Pass 1: standard Kadane's on [${arr.join(", ")}] finds the best non-wrapping subarray.`)
  );

  const normalMax = kadaneMax(arr);
  steps.push(
    step({ phase: "normal", currentStart: 0, currentEnd: arr.length - 1, currentSum: normalMax, bestSum: normalMax, activeIndex: null, normalMax, minSubarray: null, totalSum: null, result: null }, arr, "normal-max", `Best non-wrapping subarray sum = ${normalMax}.`)
  );

  const minSubarray = kadaneMin(arr);
  steps.push(
    step({ phase: "inverted", currentStart: 0, currentEnd: arr.length - 1, currentSum: minSubarray, bestSum: minSubarray, activeIndex: null, normalMax, minSubarray, totalSum: null, result: null }, arr, "min-subarray", `Pass 2: the minimum-sum subarray is ${minSubarray} — the elements NOT in this subarray are the best wrap-around candidate.`)
  );

  const totalSum = arr.reduce((a, b) => a + b, 0);
  const circularMax = totalSum - minSubarray;
  steps.push(
    step({ phase: "combine", currentStart: 0, currentEnd: arr.length - 1, currentSum: circularMax, bestSum: circularMax, activeIndex: null, normalMax, minSubarray, totalSum, result: null }, arr, "combine", `Total sum = ${totalSum}. Wrap-around candidate = total − minSubarray = ${totalSum} − (${minSubarray}) = ${circularMax}.`)
  );

  let result: number;
  let explanation: string;
  if (normalMax < 0) {
    result = normalMax;
    explanation = `Every element is negative, so the wrap-around formula would wrongly empty the array. The answer is just the best single element: ${result}.`;
  } else {
    result = Math.max(normalMax, circularMax);
    explanation = `Answer = max(non-wrapping ${normalMax}, wrap-around ${circularMax}) = ${result}.`;
  }

  steps.push(
    step({ phase: "done", currentStart: 0, currentEnd: arr.length - 1, currentSum: result, bestSum: result, activeIndex: null, normalMax, minSubarray, totalSum, result }, arr, "done", explanation, true)
  );

  return { operationLabel: "Maximum Circular Subarray Sum", steps };
}

export const maxCircularOperation: OperationDef<MaxCircularInput, MaxCircularState> = {
  id: "max-circular",
  label: "Find Max Circular Subarray Sum",
  description: "Combine a normal Kadane's pass with an inverted (minimum-subarray) pass to find the best subarray sum, allowing the subarray to wrap around the end of the array.",
  run: runMaxCircular,
  complexity: {
    time: { single: "O(n) — two linear Kadane's passes" },
    space: "O(1)",
    notes: ["If every element is negative, the wrap-around formula is skipped and the plain Kadane's result is used instead."],
  },
  sourceByLanguage: {
    cpp: {
      code: `int maxCircularSum(vector<int>& arr) {
    int n = arr.size();
    int normalMax = arr[0], curMax = arr[0];
    int minSub = arr[0], curMin = arr[0];
    int total = arr[0];
    for (int i = 1; i < n; i++) {
        curMax = max(arr[i], curMax + arr[i]);
        normalMax = max(normalMax, curMax);
        curMin = min(arr[i], curMin + arr[i]);
        minSub = min(minSub, curMin);
        total += arr[i];
    }
    if (normalMax < 0) return normalMax;
    return max(normalMax, total - minSub);
}`,
      lineMap: { start: 2, "normal-max": 8, "min-subarray": 10, combine: 14, done: 14 },
    },
    python: {
      code: `def max_circular_sum(arr):
    normal_max = cur_max = arr[0]
    min_sub = cur_min = arr[0]
    total = arr[0]
    for x in arr[1:]:
        cur_max = max(x, cur_max + x)
        normal_max = max(normal_max, cur_max)
        cur_min = min(x, cur_min + x)
        min_sub = min(min_sub, cur_min)
        total += x
    if normal_max < 0:
        return normal_max
    return max(normal_max, total - min_sub)`,
      lineMap: { start: 2, "normal-max": 7, "min-subarray": 9, combine: 13, done: 13 },
    },
    java: {
      code: `int maxCircularSum(int[] arr) {
    int normalMax = arr[0], curMax = arr[0];
    int minSub = arr[0], curMin = arr[0];
    int total = arr[0];
    for (int i = 1; i < arr.length; i++) {
        curMax = Math.max(arr[i], curMax + arr[i]);
        normalMax = Math.max(normalMax, curMax);
        curMin = Math.min(arr[i], curMin + arr[i]);
        minSub = Math.min(minSub, curMin);
        total += arr[i];
    }
    if (normalMax < 0) return normalMax;
    return Math.max(normalMax, total - minSub);
}`,
      lineMap: { start: 2, "normal-max": 7, "min-subarray": 9, combine: 13, done: 13 },
    },
    c: {
      code: `int maxCircularSum(int arr[], int n) {
    int normalMax = arr[0], curMax = arr[0];
    int minSub = arr[0], curMin = arr[0];
    int total = arr[0];
    for (int i = 1; i < n; i++) {
        curMax = (arr[i] > curMax + arr[i]) ? arr[i] : curMax + arr[i];
        if (curMax > normalMax) normalMax = curMax;
        curMin = (arr[i] < curMin + arr[i]) ? arr[i] : curMin + arr[i];
        if (curMin < minSub) minSub = curMin;
        total += arr[i];
    }
    if (normalMax < 0) return normalMax;
    int circular = total - minSub;
    return (normalMax > circular) ? normalMax : circular;
}`,
      lineMap: { start: 2, "normal-max": 7, "min-subarray": 9, combine: 13, done: 14 },
    },
  },
};
