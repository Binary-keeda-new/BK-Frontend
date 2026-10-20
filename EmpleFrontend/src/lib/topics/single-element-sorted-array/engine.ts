import type { ExecutionStep, ExecutionTrace, OperationDef } from "@/lib/engine/types";
import type { SingleElementState, SingleElementInput } from "./types";

function step(
  array: number[],
  tag: string,
  explanation: string,
  opts: Partial<Pick<SingleElementState, "left" | "right" | "mid" | "foundIndex">>,
  isFinal = false
): ExecutionStep<SingleElementState> {
  return {
    state: {
      array: [...array],
      left: opts.left ?? 0,
      right: opts.right ?? array.length - 1,
      mid: opts.mid ?? null,
      foundIndex: opts.foundIndex ?? null,
    },
    tag,
    explanation,
    isFinal,
  };
}

export function runSingleElement(input: SingleElementInput): ExecutionTrace<SingleElementState> {
  const arr = [...input.array];
  const steps: ExecutionStep<SingleElementState>[] = [];

  if (arr.length === 0 || arr.length % 2 === 0) {
    steps.push(step(arr, "error", "This technique needs a sorted array of odd length, where every value appears twice except one.", {}, true));
    return { operationLabel: "Find Single Element", steps };
  }
  if (arr.length === 1) {
    steps.push(step(arr, "done", `Only one element: ${arr[0]} is the single element.`, { left: 0, right: 0, foundIndex: 0 }, true));
    return { operationLabel: "Find Single Element", steps };
  }

  let left = 0;
  let right = arr.length - 2;
  steps.push(step(arr, "start", `Searching for the element with no pair, using a shrinking window [${left}, ${arr.length - 1}].`, { left, right: arr.length - 1 }));

  while (left < right) {
    let mid = left + Math.floor((right - left) / 2);
    if (mid % 2 === 1) mid--;
    steps.push(step(arr, "compare", `Checking the pair at index ${mid} and ${mid + 1}: ${arr[mid]} vs ${arr[mid + 1]}.`, { left, right, mid }));

    if (arr[mid] === arr[mid + 1]) {
      steps.push(step(arr, "go-right", `They match — this pair is intact, so the single element is further right. Window becomes [${mid + 2}, ${right}].`, { left: mid + 2, right, mid }));
      left = mid + 2;
    } else {
      steps.push(step(arr, "go-left", `They don't match — the pairing is already broken, so the single element is at or before index ${mid}. Window becomes [${left}, ${mid}].`, { left, right: mid, mid }));
      right = mid;
    }
  }

  steps.push(step(arr, "done", `Window has collapsed to index ${left}. The single element is ${arr[left]}.`, { left, right: left, foundIndex: left }, true));
  return { operationLabel: "Find Single Element", steps };
}

export const singleElementOperation: OperationDef<SingleElementInput, SingleElementState> = {
  id: "find",
  label: "Find Single Element",
  description: "In a sorted array where every value appears exactly twice except one, find that one value in O(log n) using a binary search over pair boundaries.",
  run: runSingleElement,
  complexity: { time: { single: "O(log n)" }, space: "O(1)" },
  sourceByLanguage: {
    cpp: {
      code: `int singleNonDuplicate(vector<int>& arr) {
    int left = 0, right = arr.size() - 2;
    while (left < right) {
        int mid = left + (right - left) / 2;
        if (mid % 2 == 1) mid--;
        if (arr[mid] == arr[mid + 1]) {
            left = mid + 2;
        } else {
            right = mid;
        }
    }
    return arr[left];
}`,
      lineMap: { start: 2, compare: 5, "go-right": 7, "go-left": 9, done: 13 },
    },
    python: {
      code: `def single_non_duplicate(arr):
    left, right = 0, len(arr) - 2
    while left < right:
        mid = left + (right - left) // 2
        if mid % 2 == 1:
            mid -= 1
        if arr[mid] == arr[mid + 1]:
            left = mid + 2
        else:
            right = mid
    return arr[left]`,
      lineMap: { start: 2, compare: 7, "go-right": 8, "go-left": 10, done: 11 },
    },
    java: {
      code: `int singleNonDuplicate(int[] arr) {
    int left = 0, right = arr.length - 2;
    while (left < right) {
        int mid = left + (right - left) / 2;
        if (mid % 2 == 1) mid--;
        if (arr[mid] == arr[mid + 1]) {
            left = mid + 2;
        } else {
            right = mid;
        }
    }
    return arr[left];
}`,
      lineMap: { start: 2, compare: 5, "go-right": 7, "go-left": 9, done: 13 },
    },
    c: {
      code: `int singleNonDuplicate(int arr[], int n) {
    int left = 0, right = n - 2;
    while (left < right) {
        int mid = left + (right - left) / 2;
        if (mid % 2 == 1) mid--;
        if (arr[mid] == arr[mid + 1]) {
            left = mid + 2;
        } else {
            right = mid;
        }
    }
    return arr[left];
}`,
      lineMap: { start: 2, compare: 5, "go-right": 7, "go-left": 9, done: 13 },
    },
  },
};
