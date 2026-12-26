import type { ExecutionStep, ExecutionTrace, OperationDef } from "@/lib/engine/types";
import type { BinarySearchState, BinarySearchInput } from "./types";

function step(
  array: number[],
  target: number,
  tag: string,
  explanation: string,
  opts: Partial<Pick<BinarySearchState, "left" | "right" | "mid" | "found" | "foundIndex">>,
  metrics?: Record<string, number>,
  isFinal = false
): ExecutionStep<BinarySearchState> {
  return {
    state: {
      array: [...array],
      target,
      left: opts.left ?? 0,
      right: opts.right ?? array.length - 1,
      mid: opts.mid ?? null,
      found: opts.found ?? null,
      foundIndex: opts.foundIndex ?? null,
    },
    tag,
    explanation,
    metrics,
    isFinal,
  };
}

export function isSorted(arr: number[]): boolean {
  for (let i = 1; i < arr.length; i++) {
    if (arr[i] < arr[i - 1]) return false;
  }
  return true;
}

export function runBinarySearch(input: BinarySearchInput): ExecutionTrace<BinarySearchState> {
  const arr = [...input.array];
  const { target } = input;
  const steps: ExecutionStep<BinarySearchState>[] = [];

  if (!isSorted(arr)) {
    steps.push(
      step(arr, target, "error", "Binary search requires a sorted array. Sort the array first, then search.", {
        left: 0,
        right: arr.length - 1,
      })
    );
    return { operationLabel: "Binary Search", steps };
  }

  let left = 0;
  let right = arr.length - 1;
  let comparisons = 0;

  steps.push(
    step(arr, target, "start", `Searching for ${target} in a sorted array of ${arr.length} elements.`, { left, right })
  );

  while (left <= right) {
    const mid = left + Math.floor((right - left) / 2);
    comparisons++;
    steps.push(
      step(arr, target, "mid", `Checking middle index ${mid} (value ${arr[mid]}).`, { left, right, mid }, { comparisons })
    );

    if (arr[mid] === target) {
      steps.push(
        step(arr, target, "found", `Found ${target} at index ${mid}!`, { left, right, mid, found: true, foundIndex: mid }, { comparisons }, true)
      );
      return { operationLabel: "Binary Search", steps };
    } else if (arr[mid] < target) {
      steps.push(
        step(arr, target, "go-right", `${arr[mid]} < ${target}: discard the left half, search [${mid + 1}, ${right}].`, { left: mid + 1, right, mid }, { comparisons })
      );
      left = mid + 1;
    } else {
      steps.push(
        step(arr, target, "go-left", `${arr[mid]} > ${target}: discard the right half, search [${left}, ${mid - 1}].`, { left, right: mid - 1, mid }, { comparisons })
      );
      right = mid - 1;
    }
  }

  steps.push(
    step(arr, target, "not-found", `Search space is empty. ${target} is not in the array.`, { left, right, mid: null, found: false, foundIndex: null }, { comparisons }, true)
  );

  return { operationLabel: "Binary Search", steps };
}

export const binarySearchOperation: OperationDef<BinarySearchInput, BinarySearchState> = {
  id: "binary-search",
  label: "Binary Search",
  description:
    "Search a sorted array by repeatedly checking the middle element and discarding the half that cannot contain the target.",
  run: runBinarySearch,
  complexity: {
    time: { best: "O(1) — target is the middle element", average: "O(log n)", worst: "O(log n)" },
    space: "O(1) iterative",
    notes: ["Requires the array to already be sorted."],
  },
  sourceByLanguage: {
    cpp: {
      code: `#include <iostream>
using namespace std;

int binarySearch(int arr[], int n, int target);

int main() {
    int arr[] = {2, 5, 8, 12, 16, 23, 38, 45, 56, 72};
    int n = 10;
    int target = 23;
    cout << binarySearch(arr, n, target) << endl;
    return 0;
}

int binarySearch(int arr[], int n, int target) {
    int left = 0, right = n - 1;
    while (left <= right) {
        int mid = left + (right - left) / 2;
        if (arr[mid] == target) {
            return mid;
        } else if (arr[mid] < target) {
            left = mid + 1;
        } else {
            right = mid - 1;
        }
    }
    return -1;
}`,
      lineMap: { start: 6, mid: 17, found: 19, "go-right": 21, "go-left": 23, "not-found": 26 },
    },
    python: {
      code: `def binary_search(arr, target):
    left, right = 0, len(arr) - 1
    while left <= right:
        mid = left + (right - left) // 2
        if arr[mid] == target:
            return mid
        elif arr[mid] < target:
            left = mid + 1
        else:
            right = mid - 1
    return -1`,
      lineMap: { start: 2, mid: 4, found: 6, "go-right": 8, "go-left": 10, "not-found": 11 },
    },
    java: {
      code: `public class Main {
    public static void main(String[] args) {
        int[] arr = {2, 5, 8, 12, 16, 23, 38, 45, 56, 72};
        int target = 23;
        System.out.println(binarySearch(arr, target));
    }

    static int binarySearch(int[] arr, int target) {
        int left = 0, right = arr.length - 1;
        while (left <= right) {
            int mid = left + (right - left) / 2;
            if (arr[mid] == target) {
                return mid;
            } else if (arr[mid] < target) {
                left = mid + 1;
            } else {
                right = mid - 1;
            }
        }
        return -1;
    }
}`,
      lineMap: { start: 2, mid: 11, found: 13, "go-right": 15, "go-left": 17, "not-found": 20 },
    },
    c: {
      code: `#include <stdio.h>

int binarySearch(int arr[], int n, int target);

int main() {
    int arr[] = {2, 5, 8, 12, 16, 23, 38, 45, 56, 72};
    int n = 10;
    int target = 23;
    printf("%d\\n", binarySearch(arr, n, target));
    return 0;
}

int binarySearch(int arr[], int n, int target) {
    int left = 0, right = n - 1;
    while (left <= right) {
        int mid = left + (right - left) / 2;
        if (arr[mid] == target) {
            return mid;
        } else if (arr[mid] < target) {
            left = mid + 1;
        } else {
            right = mid - 1;
        }
    }
    return -1;
}`,
      lineMap: { start: 5, mid: 16, found: 18, "go-right": 20, "go-left": 22, "not-found": 25 },
    },
  },
};
