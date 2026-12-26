import type { ExecutionStep, ExecutionTrace, OperationDef } from "@/lib/engine/types";
import type { SortState, SortInput } from "./types";

function step(
  array: number[],
  tag: string,
  explanation: string,
  opts: Partial<Pick<SortState, "comparing" | "swapping" | "sortedIndices" | "activeIndex">> = {},
  metrics?: Record<string, number>,
  isFinal = false
): ExecutionStep<SortState> {
  return {
    state: {
      array: [...array],
      comparing: opts.comparing ?? [],
      swapping: opts.swapping ?? [],
      sortedIndices: opts.sortedIndices ?? [],
      activeIndex: opts.activeIndex ?? null,
    },
    tag,
    explanation,
    metrics,
    isFinal,
  };
}

export function runBubbleSort(input: SortInput): ExecutionTrace<SortState> {
  const arr = [...input.array];
  const n = arr.length;
  const steps: ExecutionStep<SortState>[] = [];
  let comparisons = 0;
  let swaps = 0;
  const sorted: number[] = [];

  steps.push(step(arr, "start", `Starting Bubble Sort on [${arr.join(", ")}].`, { sortedIndices: [...sorted] }));

  for (let i = 0; i < n - 1; i++) {
    let swappedThisPass = false;
    for (let j = 0; j < n - i - 1; j++) {
      comparisons++;
      steps.push(
        step(arr, "compare", `Comparing index ${j} (${arr[j]}) and index ${j + 1} (${arr[j + 1]}).`, {
          comparing: [j, j + 1],
          sortedIndices: [...sorted],
        }, { comparisons, swaps })
      );
      if (arr[j] > arr[j + 1]) {
        [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]];
        swaps++;
        swappedThisPass = true;
        steps.push(
          step(arr, "swap", `${arr[j + 1]} > ${arr[j]} is false after swap — swapping indices ${j} and ${j + 1}.`, {
            swapping: [j, j + 1],
            sortedIndices: [...sorted],
          }, { comparisons, swaps })
        );
      }
    }
    sorted.unshift(n - 1 - i);
    steps.push(
      step(arr, "mark-sorted", `Largest remaining element is now at index ${n - 1 - i}. It is locked in place.`, {
        sortedIndices: [...sorted],
      }, { comparisons, swaps })
    );
    if (!swappedThisPass) {
      steps.push(
        step(arr, "early-exit", "No swaps happened in this pass — the array is already sorted.", {
          sortedIndices: arr.map((_, idx) => idx),
        }, { comparisons, swaps })
      );
      break;
    }
  }

  const allSorted = arr.map((_, idx) => idx);
  steps.push(
    step(arr, "done", `Sorting complete: [${arr.join(", ")}]. Total comparisons: ${comparisons}, swaps: ${swaps}.`, {
      sortedIndices: allSorted,
    }, { comparisons, swaps }, true)
  );

  return { operationLabel: "Bubble Sort", steps };
}

export const bubbleSortOperation: OperationDef<SortInput, SortState> = {
  id: "bubble-sort",
  label: "Bubble Sort",
  description:
    "Repeatedly step through the array, compare each adjacent pair, and swap them if they are out of order. Each full pass bubbles the largest remaining value to the end.",
  run: runBubbleSort,
  complexity: {
    time: { best: "O(n) — already sorted, early exit", average: "O(n²)", worst: "O(n²)" },
    space: "O(1)",
    notes: ["Stable sort: equal elements keep their relative order."],
  },
  sourceByLanguage: {
    cpp: {
      code: `#include <iostream>
using namespace std;

void bubbleSort(int arr[], int n);

int main() {
    int arr[] = {5, 2, 9, 1, 5, 6};
    int n = 6;
    bubbleSort(arr, n);
    for (int i = 0; i < n; i++) cout << arr[i] << " ";
    cout << endl;
    return 0;
}

void bubbleSort(int arr[], int n) {
    for (int i = 0; i < n - 1; i++) {
        bool swapped = false;
        for (int j = 0; j < n - i - 1; j++) {
            if (arr[j] > arr[j + 1]) {
                int temp = arr[j];
                arr[j] = arr[j + 1];
                arr[j + 1] = temp;
                swapped = true;
            }
        }
        if (!swapped) break;
    }
}`,
      lineMap: { start: 6, compare: 19, swap: 21, "mark-sorted": 16, "early-exit": 26, done: 28 },
    },
    python: {
      code: `def bubble_sort(arr):
    n = len(arr)
    for i in range(n - 1):
        swapped = False
        for j in range(n - i - 1):
            if arr[j] > arr[j + 1]:
                arr[j], arr[j + 1] = arr[j + 1], arr[j]
                swapped = True
        if not swapped:
            break
    return arr`,
      lineMap: { start: 1, compare: 6, swap: 7, "mark-sorted": 3, "early-exit": 10, done: 11 },
    },
    java: {
      code: `public class Main {
    public static void main(String[] args) {
        int[] arr = {5, 2, 9, 1, 5, 6};
        bubbleSort(arr);
        for (int v : arr) System.out.print(v + " ");
        System.out.println();
    }

    static void bubbleSort(int[] arr) {
        int n = arr.length;
        for (int i = 0; i < n - 1; i++) {
            boolean swapped = false;
            for (int j = 0; j < n - i - 1; j++) {
                if (arr[j] > arr[j + 1]) {
                    int temp = arr[j];
                    arr[j] = arr[j + 1];
                    arr[j + 1] = temp;
                    swapped = true;
                }
            }
            if (!swapped) break;
        }
    }
}`,
      lineMap: { start: 2, compare: 14, swap: 16, "mark-sorted": 10, "early-exit": 21, done: 23 },
    },
    c: {
      code: `#include <stdio.h>

void bubbleSort(int arr[], int n);

int main() {
    int arr[] = {5, 2, 9, 1, 5, 6};
    int n = 6;
    bubbleSort(arr, n);
    for (int i = 0; i < n; i++) printf("%d ", arr[i]);
    printf("\\n");
    return 0;
}

void bubbleSort(int arr[], int n) {
    for (int i = 0; i < n - 1; i++) {
        int swapped = 0;
        for (int j = 0; j < n - i - 1; j++) {
            if (arr[j] > arr[j + 1]) {
                int temp = arr[j];
                arr[j] = arr[j + 1];
                arr[j + 1] = temp;
                swapped = 1;
            }
        }
        if (!swapped) break;
    }
}`,
      lineMap: { start: 5, compare: 18, swap: 20, "mark-sorted": 15, "early-exit": 25, done: 27 },
    },
  },
};
