import type { ExecutionStep, ExecutionTrace, OperationDef } from "@/lib/engine/types";
import type { MissingNumberState, MissingNumberInput } from "./types";

function step(
  array: number[],
  n: number,
  tag: string,
  explanation: string,
  fields: Partial<Omit<MissingNumberState, "array" | "n">>,
  isFinal = false
): ExecutionStep<MissingNumberState> {
  return {
    state: {
      array: [...array],
      n,
      scanIndex: fields.scanIndex ?? null,
      actualSum: fields.actualSum ?? 0,
      expectedSum: fields.expectedSum ?? 0,
      missing: fields.missing ?? null,
    },
    tag,
    explanation,
    isFinal,
  };
}

export function runMissingNumber(input: MissingNumberInput): ExecutionTrace<MissingNumberState> {
  const { array, n } = input;
  const steps: ExecutionStep<MissingNumberState>[] = [];

  if (n < 1 || array.length !== n - 1) {
    steps.push(step(array, n, "error", `Expected an array of length ${n - 1} holding the numbers 1..${n} with exactly one missing — got length ${array.length}.`, {}, true));
    return { operationLabel: "Find Missing Number", steps };
  }

  const expectedSum = (n * (n + 1)) / 2;
  steps.push(step(array, n, "start", `The numbers 1..${n} should sum to ${n}(${n}+1)/2 = ${expectedSum}.`, { expectedSum }));

  let actualSum = 0;
  for (let i = 0; i < array.length; i++) {
    actualSum += array[i];
    steps.push(step(array, n, "scan", `Adding arr[${i}] = ${array[i]} to the running sum: ${actualSum}.`, { expectedSum, actualSum, scanIndex: i }));
  }

  const missing = expectedSum - actualSum;
  steps.push(
    step(array, n, "done", `Missing number = expected sum − actual sum = ${expectedSum} − ${actualSum} = ${missing}.`, {
      expectedSum, actualSum, missing,
    }, true)
  );

  return { operationLabel: "Find Missing Number", steps };
}

export const missingNumberOperation: OperationDef<MissingNumberInput, MissingNumberState> = {
  id: "find",
  label: "Find Missing Number",
  description: "An array holds the numbers 1..n with exactly one missing. Find it by comparing the expected sum to the actual sum.",
  run: runMissingNumber,
  complexity: { time: { single: "O(n)" }, space: "O(1)" },
  sourceByLanguage: {
    cpp: {
      code: `int findMissing(vector<int>& arr, int n) {
    int expectedSum = n * (n + 1) / 2;
    int actualSum = 0;
    for (int i = 0; i < (int)arr.size(); i++) {
        actualSum += arr[i];
    }
    return expectedSum - actualSum;
}`,
      lineMap: { start: 2, scan: 5, done: 7 },
    },
    python: {
      code: `def find_missing(arr, n):
    expected_sum = n * (n + 1) // 2
    actual_sum = 0
    for x in arr:
        actual_sum += x
    return expected_sum - actual_sum`,
      lineMap: { start: 2, scan: 5, done: 6 },
    },
    java: {
      code: `int findMissing(int[] arr, int n) {
    int expectedSum = n * (n + 1) / 2;
    int actualSum = 0;
    for (int x : arr) {
        actualSum += x;
    }
    return expectedSum - actualSum;
}`,
      lineMap: { start: 2, scan: 5, done: 7 },
    },
    c: {
      code: `int findMissing(int arr[], int len, int n) {
    int expectedSum = n * (n + 1) / 2;
    int actualSum = 0;
    for (int i = 0; i < len; i++) {
        actualSum += arr[i];
    }
    return expectedSum - actualSum;
}`,
      lineMap: { start: 2, scan: 5, done: 7 },
    },
  },
};
