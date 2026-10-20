import type { ExecutionStep, ExecutionTrace, OperationDef } from "@/lib/engine/types";
import type { Sort012State, Sort012Input } from "./types";

function step(
  array: number[],
  low: number,
  mid: number | null,
  high: number,
  tag: string,
  explanation: string,
  isFinal = false
): ExecutionStep<Sort012State> {
  return { state: { array: [...array], low, mid, high }, tag, explanation, isFinal };
}

export function runSort012(input: Sort012Input): ExecutionTrace<Sort012State> {
  const arr = [...input.array];
  const steps: ExecutionStep<Sort012State>[] = [];

  if (arr.some((v) => v !== 0 && v !== 1 && v !== 2)) {
    steps.push(step(arr, 0, null, arr.length - 1, "error", "This technique only sorts arrays containing exactly the values 0, 1, and 2.", true));
    return { operationLabel: "Sort 0s, 1s, 2s", steps };
  }
  if (arr.length === 0) {
    steps.push(step(arr, 0, null, -1, "done", "Empty array — already sorted.", true));
    return { operationLabel: "Sort 0s, 1s, 2s", steps };
  }

  let low = 0;
  let mid = 0;
  let high = arr.length - 1;

  steps.push(step(arr, low, mid, high, "start", "low and mid both start at 0; high starts at the last index. Partition into [0s | 1s | 2s] in one pass."));

  while (mid <= high) {
    steps.push(step(arr, low, mid, high, "check", `arr[mid=${mid}] = ${arr[mid]}.`));
    if (arr[mid] === 0) {
      [arr[low], arr[mid]] = [arr[mid], arr[low]];
      low++;
      mid++;
      steps.push(step(arr, low, mid, high, "swap-low", `It's a 0 — swap into the 0-region at low, then advance both low and mid.`));
    } else if (arr[mid] === 1) {
      mid++;
      steps.push(step(arr, low, mid, high, "advance", `It's a 1 — already in the right region. Just advance mid.`));
    } else {
      [arr[mid], arr[high]] = [arr[high], arr[mid]];
      high--;
      steps.push(step(arr, low, mid, high, "swap-high", `It's a 2 — swap into the 2-region at high, then pull high in. mid stays, since the swapped-in value hasn't been checked yet.`));
    }
  }

  steps.push(step(arr, low, null, high, "done", `Done: [${arr.join(", ")}] — every 0 before every 1 before every 2.`, true));

  return { operationLabel: "Sort 0s, 1s, 2s", steps };
}

export const sort012Operation: OperationDef<Sort012Input, Sort012State> = {
  id: "sort",
  label: "Sort 0s, 1s, 2s",
  description: "The Dutch National Flag algorithm: partition an array of only 0s, 1s, and 2s into three regions in a single pass, using three pointers.",
  run: runSort012,
  complexity: { time: { single: "O(n)" }, space: "O(1) — in place" },
  sourceByLanguage: {
    cpp: {
      code: `void sort012(vector<int>& arr) {
    int low = 0, mid = 0, high = (int)arr.size() - 1;
    while (mid <= high) {
        if (arr[mid] == 0) {
            swap(arr[low], arr[mid]);
            low++; mid++;
        } else if (arr[mid] == 1) {
            mid++;
        } else {
            swap(arr[mid], arr[high]);
            high--;
        }
    }
}`,
      lineMap: { start: 2, check: 4, "swap-low": 5, advance: 8, "swap-high": 10, done: 14 },
    },
    python: {
      code: `def sort_012(arr):
    low, mid, high = 0, 0, len(arr) - 1
    while mid <= high:
        if arr[mid] == 0:
            arr[low], arr[mid] = arr[mid], arr[low]
            low += 1
            mid += 1
        elif arr[mid] == 1:
            mid += 1
        else:
            arr[mid], arr[high] = arr[high], arr[mid]
            high -= 1
    return arr`,
      lineMap: { start: 2, check: 4, "swap-low": 5, advance: 9, "swap-high": 11, done: 13 },
    },
    java: {
      code: `void sort012(int[] arr) {
    int low = 0, mid = 0, high = arr.length - 1;
    while (mid <= high) {
        if (arr[mid] == 0) {
            int t = arr[low]; arr[low] = arr[mid]; arr[mid] = t;
            low++; mid++;
        } else if (arr[mid] == 1) {
            mid++;
        } else {
            int t = arr[mid]; arr[mid] = arr[high]; arr[high] = t;
            high--;
        }
    }
}`,
      lineMap: { start: 2, check: 4, "swap-low": 5, advance: 8, "swap-high": 10, done: 14 },
    },
    c: {
      code: `void sort012(int arr[], int n) {
    int low = 0, mid = 0, high = n - 1;
    while (mid <= high) {
        if (arr[mid] == 0) {
            int t = arr[low]; arr[low] = arr[mid]; arr[mid] = t;
            low++; mid++;
        } else if (arr[mid] == 1) {
            mid++;
        } else {
            int t = arr[mid]; arr[mid] = arr[high]; arr[high] = t;
            high--;
        }
    }
}`,
      lineMap: { start: 2, check: 4, "swap-low": 5, advance: 8, "swap-high": 10, done: 14 },
    },
  },
};
