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

export function runSelectionSort(input: SortInput): ExecutionTrace<SortState> {
  const arr = [...input.array];
  const n = arr.length;
  const steps: ExecutionStep<SortState>[] = [];
  let comparisons = 0;
  let swaps = 0;
  const sorted: number[] = [];

  steps.push(step(arr, "start", `Starting Selection Sort on [${arr.join(", ")}].`, { sortedIndices: [] }));

  for (let i = 0; i < n - 1; i++) {
    let minIdx = i;
    steps.push(
      step(arr, "select", `Assume index ${i} (${arr[i]}) is the minimum of the unsorted region.`, {
        activeIndex: minIdx,
        sortedIndices: [...sorted],
      })
    );

    for (let j = i + 1; j < n; j++) {
      comparisons++;
      steps.push(
        step(arr, "compare", `Comparing arr[${j}] = ${arr[j]} with current minimum arr[${minIdx}] = ${arr[minIdx]}.`, {
          comparing: [j, minIdx],
          activeIndex: minIdx,
          sortedIndices: [...sorted],
        }, { comparisons, swaps })
      );
      if (arr[j] < arr[minIdx]) {
        minIdx = j;
        steps.push(
          step(arr, "new-min", `New minimum found at index ${minIdx} (${arr[minIdx]}).`, {
            activeIndex: minIdx,
            sortedIndices: [...sorted],
          }, { comparisons, swaps })
        );
      }
    }

    if (minIdx !== i) {
      [arr[i], arr[minIdx]] = [arr[minIdx], arr[i]];
      swaps++;
      steps.push(
        step(arr, "swap", `Swapping index ${i} and index ${minIdx} to place the minimum.`, {
          swapping: [i, minIdx],
          sortedIndices: [...sorted],
        }, { comparisons, swaps })
      );
    }
    sorted.push(i);
    steps.push(
      step(arr, "mark-sorted", `Index ${i} now holds its final sorted value: ${arr[i]}.`, {
        sortedIndices: [...sorted],
      }, { comparisons, swaps })
    );
  }
  sorted.push(n - 1);

  steps.push(
    step(arr, "done", `Sorting complete: [${arr.join(", ")}]. Total comparisons: ${comparisons}, swaps: ${swaps}.`, {
      sortedIndices: [...sorted],
    }, { comparisons, swaps }, true)
  );

  return { operationLabel: "Selection Sort", steps };
}

export const selectionSortOperation: OperationDef<SortInput, SortState> = {
  id: "selection-sort",
  label: "Selection Sort",
  description:
    "Repeatedly scan the unsorted region to find its minimum, then swap it into place at the front of that region.",
  run: runSelectionSort,
  complexity: {
    time: { single: "O(n²) in all cases — the scan for a minimum always runs fully" },
    space: "O(1)",
    notes: ["Not stable in general, but performs the minimum possible number of swaps: O(n)."],
  },
  sourceByLanguage: {
    cpp: {
      code: `void selectionSort(int arr[], int n) {
    for (int i = 0; i < n - 1; i++) {
        int minIdx = i;
        for (int j = i + 1; j < n; j++) {
            if (arr[j] < arr[minIdx]) {
                minIdx = j;
            }
        }
        if (minIdx != i) {
            int temp = arr[i];
            arr[i] = arr[minIdx];
            arr[minIdx] = temp;
        }
    }
}`,
      lineMap: { start: 1, select: 3, compare: 5, "new-min": 6, swap: 11, "mark-sorted": 2, done: 15 },
    },
    python: {
      code: `def selection_sort(arr):
    n = len(arr)
    for i in range(n - 1):
        min_idx = i
        for j in range(i + 1, n):
            if arr[j] < arr[min_idx]:
                min_idx = j
        if min_idx != i:
            arr[i], arr[min_idx] = arr[min_idx], arr[i]
    return arr`,
      lineMap: { start: 1, select: 4, compare: 6, "new-min": 7, swap: 9, "mark-sorted": 3, done: 10 },
    },
    java: {
      code: `void selectionSort(int[] arr) {
    int n = arr.length;
    for (int i = 0; i < n - 1; i++) {
        int minIdx = i;
        for (int j = i + 1; j < n; j++) {
            if (arr[j] < arr[minIdx]) {
                minIdx = j;
            }
        }
        if (minIdx != i) {
            int temp = arr[i];
            arr[i] = arr[minIdx];
            arr[minIdx] = temp;
        }
    }
}`,
      lineMap: { start: 1, select: 4, compare: 6, "new-min": 7, swap: 12, "mark-sorted": 3, done: 16 },
    },
    c: {
      code: `void selectionSort(int arr[], int n) {
    for (int i = 0; i < n - 1; i++) {
        int minIdx = i;
        for (int j = i + 1; j < n; j++) {
            if (arr[j] < arr[minIdx]) {
                minIdx = j;
            }
        }
        if (minIdx != i) {
            int temp = arr[i];
            arr[i] = arr[minIdx];
            arr[minIdx] = temp;
        }
    }
}`,
      lineMap: { start: 1, select: 3, compare: 5, "new-min": 6, swap: 11, "mark-sorted": 2, done: 15 },
    },
  },
};
