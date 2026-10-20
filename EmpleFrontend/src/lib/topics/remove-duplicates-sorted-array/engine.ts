import type { ExecutionStep, ExecutionTrace, OperationDef } from "@/lib/engine/types";
import type { RemoveDuplicatesState, RemoveDuplicatesInput } from "./types";

function step(
  array: number[],
  tag: string,
  explanation: string,
  fields: Partial<Omit<RemoveDuplicatesState, "array">>,
  isFinal = false
): ExecutionStep<RemoveDuplicatesState> {
  return {
    state: { array: [...array], slow: fields.slow ?? 0, fast: fields.fast ?? null, newLength: fields.newLength ?? null },
    tag,
    explanation,
    isFinal,
  };
}

function isSorted(arr: number[]): boolean {
  for (let i = 1; i < arr.length; i++) if (arr[i] < arr[i - 1]) return false;
  return true;
}

export function runRemoveDuplicates(input: RemoveDuplicatesInput): ExecutionTrace<RemoveDuplicatesState> {
  const arr = [...input.array];
  const steps: ExecutionStep<RemoveDuplicatesState>[] = [];

  if (!isSorted(arr)) {
    steps.push(step(arr, "error", "This technique requires a sorted array — sort it first.", {}, true));
    return { operationLabel: "Remove Duplicates", steps };
  }
  if (arr.length === 0) {
    steps.push(step(arr, "done", "Empty array — nothing to deduplicate. New length is 0.", { newLength: 0 }, true));
    return { operationLabel: "Remove Duplicates", steps };
  }

  let slow = 0;
  steps.push(step(arr, "start", `The write pointer (slow) starts at index 0, holding the first distinct value ${arr[0]}.`, { slow, fast: null }));

  for (let fast = 1; fast < arr.length; fast++) {
    steps.push(step(arr, "compare", `Read pointer (fast) at index ${fast}: ${arr[fast]}. Compare to arr[slow=${slow}] = ${arr[slow]}.`, { slow, fast }));
    if (arr[fast] !== arr[slow]) {
      slow++;
      arr[slow] = arr[fast];
      steps.push(step(arr, "write", `${arr[fast]} is a new distinct value — advance slow to ${slow} and write it there.`, { slow, fast }));
    }
  }

  const newLength = slow + 1;
  steps.push(
    step(arr, "done", `Deduplication complete. The first ${newLength} entries hold the unique values: [${arr.slice(0, newLength).join(", ")}].`, {
      slow, fast: null, newLength,
    }, true)
  );

  return { operationLabel: "Remove Duplicates", steps };
}

export const removeDuplicatesOperation: OperationDef<RemoveDuplicatesInput, RemoveDuplicatesState> = {
  id: "remove",
  label: "Remove Duplicates",
  description: "In a sorted array, remove duplicates in place using two pointers: a slow write pointer and a fast read pointer.",
  run: runRemoveDuplicates,
  complexity: { time: { single: "O(n)" }, space: "O(1) — in place" },
  sourceByLanguage: {
    cpp: {
      code: `int removeDuplicates(vector<int>& arr) {
    if (arr.empty()) return 0;
    int slow = 0;
    for (int fast = 1; fast < (int)arr.size(); fast++) {
        if (arr[fast] != arr[slow]) {
            slow++;
            arr[slow] = arr[fast];
        }
    }
    return slow + 1;
}`,
      lineMap: { start: 3, compare: 5, write: 7, done: 10 },
    },
    python: {
      code: `def remove_duplicates(arr):
    if not arr:
        return 0
    slow = 0
    for fast in range(1, len(arr)):
        if arr[fast] != arr[slow]:
            slow += 1
            arr[slow] = arr[fast]
    return slow + 1`,
      lineMap: { start: 4, compare: 6, write: 8, done: 9 },
    },
    java: {
      code: `int removeDuplicates(int[] arr) {
    if (arr.length == 0) return 0;
    int slow = 0;
    for (int fast = 1; fast < arr.length; fast++) {
        if (arr[fast] != arr[slow]) {
            slow++;
            arr[slow] = arr[fast];
        }
    }
    return slow + 1;
}`,
      lineMap: { start: 3, compare: 5, write: 7, done: 10 },
    },
    c: {
      code: `int removeDuplicates(int arr[], int n) {
    if (n == 0) return 0;
    int slow = 0;
    for (int fast = 1; fast < n; fast++) {
        if (arr[fast] != arr[slow]) {
            slow++;
            arr[slow] = arr[fast];
        }
    }
    return slow + 1;
}`,
      lineMap: { start: 3, compare: 5, write: 7, done: 10 },
    },
  },
};
