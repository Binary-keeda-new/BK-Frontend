import type { ExecutionStep, ExecutionTrace, OperationDef } from "@/lib/engine/types";
import type { LoopState, LoopInput } from "./types";

function step(
  array: number[],
  index: number | null,
  runningSum: number,
  iterationCount: number,
  tag: string,
  explanation: string,
  isFinal = false
): ExecutionStep<LoopState> {
  return { state: { array: [...array], index, runningSum, iterationCount }, tag, explanation, isFinal };
}

export function runSumArray(input: LoopInput): ExecutionTrace<LoopState> {
  const arr = input.array;
  const steps: ExecutionStep<LoopState>[] = [];

  if (arr.length === 0) {
    steps.push(step([], null, 0, 0, "done", "The array is empty — the loop body never runs, and the sum stays 0.", true));
    return { operationLabel: "Sum Array", steps };
  }

  steps.push(step(arr, null, 0, 0, "start", `sum = 0. The for loop will run once for each of the ${arr.length} elements (i = 0 to ${arr.length - 1}).`));

  let sum = 0;
  for (let i = 0; i < arr.length; i++) {
    const before = sum;
    sum += arr[i];
    steps.push(step(arr, i, sum, i + 1, "iterate", `i = ${i}: sum = sum + arr[${i}] = ${before} + ${arr[i]} = ${sum}.`));
  }

  steps.push(step(arr, null, sum, arr.length, "done", `The condition i < ${arr.length} is now false, so the loop exits. Total sum = ${sum}.`, true));
  return { operationLabel: "Sum Array", steps };
}

export const loopsOperation: OperationDef<LoopInput, LoopState> = {
  id: "sum-array",
  label: "Sum Array",
  description:
    "A for loop with a counter i: start at 0, run the loop body while i is less than the array length, adding one to i after each pass. Each pass adds the next element to a running sum.",
  run: runSumArray,
  complexity: {
    time: { single: "O(n) — one iteration per element" },
    space: "O(1) — just the loop counter and running sum, regardless of n",
    notes: ["Contrast with Recursion: this loop solves the same kind of accumulation problem in O(1) space, versus recursion's O(n) call-stack space."],
  },
  sourceByLanguage: {
    cpp: {
      code: `int sumArray(int arr[], int n) {
    int sum = 0;
    for (int i = 0; i < n; i++) {
        sum += arr[i];
    }
    return sum;
}`,
      lineMap: { start: 2, iterate: 4, done: 6 },
    },
    python: {
      code: `def sum_array(arr):
    total = 0
    for i in range(len(arr)):
        total += arr[i]
    return total`,
      lineMap: { start: 2, iterate: 4, done: 5 },
    },
    java: {
      code: `int sumArray(int[] arr) {
    int sum = 0;
    for (int i = 0; i < arr.length; i++) {
        sum += arr[i];
    }
    return sum;
}`,
      lineMap: { start: 2, iterate: 4, done: 6 },
    },
    c: {
      code: `int sumArray(int arr[], int n) {
    int sum = 0;
    for (int i = 0; i < n; i++) {
        sum += arr[i];
    }
    return sum;
}`,
      lineMap: { start: 2, iterate: 4, done: 6 },
    },
  },
};
