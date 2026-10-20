import type { ExecutionStep, ExecutionTrace, OperationDef } from "@/lib/engine/types";
import type { SortState, SortInput } from "./types";

function range(a: number, b: number): number[] {
  const out: number[] = [];
  for (let i = a; i <= b; i++) out.push(i);
  return out;
}

function step(
  array: number[],
  tag: string,
  explanation: string,
  opts: Partial<Pick<SortState, "comparing" | "swapping" | "sortedIndices" | "activeIndex" | "rangeStart" | "rangeEnd" | "pivotIndex">> = {},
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
      rangeStart: opts.rangeStart,
      rangeEnd: opts.rangeEnd,
      pivotIndex: opts.pivotIndex,
    },
    tag,
    explanation,
    metrics,
    isFinal,
  };
}

export function runQuickSort(input: SortInput): ExecutionTrace<SortState> {
  const arr = [...input.array];
  const n = arr.length;
  const steps: ExecutionStep<SortState>[] = [];
  let comparisons = 0;
  let swaps = 0;
  const sortedSet: number[] = [];

  steps.push(step(arr, "start", `Starting Quick Sort on [${arr.join(", ")}].`));

  function partition(lo: number, hi: number): number {
    const pivotValue = arr[hi];
    steps.push(step(arr, "choose-pivot", `Choosing arr[${hi}] = ${pivotValue} as the pivot for range [${lo}, ${hi}].`, { pivotIndex: hi, rangeStart: lo, rangeEnd: hi }, { comparisons, swaps }));
    let i = lo;
    for (let j = lo; j < hi; j++) {
      comparisons++;
      steps.push(
        step(arr, "compare", `Comparing arr[${j}] = ${arr[j]} with pivot ${pivotValue}.`, { comparing: [j, hi], pivotIndex: hi, rangeStart: lo, rangeEnd: hi, sortedIndices: [...sortedSet] }, { comparisons, swaps })
      );
      if (arr[j] < pivotValue) {
        [arr[i], arr[j]] = [arr[j], arr[i]];
        swaps++;
        steps.push(
          step(arr, "swap", `${arr[j]} < pivot — swap indices ${i} and ${j}.`, { swapping: [i, j], pivotIndex: hi, rangeStart: lo, rangeEnd: hi, sortedIndices: [...sortedSet] }, { comparisons, swaps })
        );
        i++;
      }
    }
    [arr[i], arr[hi]] = [arr[hi], arr[i]];
    swaps++;
    steps.push(
      step(arr, "swap-pivot", `Placing the pivot into its final position: swap indices ${i} and ${hi}.`, { swapping: [i, hi], pivotIndex: i, rangeStart: lo, rangeEnd: hi, sortedIndices: [...sortedSet] }, { comparisons, swaps })
    );
    return i;
  }

  function quickSort(lo: number, hi: number) {
    if (lo > hi) return;
    if (lo === hi) {
      sortedSet.push(lo);
      steps.push(step(arr, "mark-sorted", `Single element at index ${lo} is trivially sorted.`, { sortedIndices: [...sortedSet] }, { comparisons, swaps }));
      return;
    }
    const pivotIndex = partition(lo, hi);
    sortedSet.push(pivotIndex);
    steps.push(step(arr, "pivot-placed", `Pivot ${arr[pivotIndex]} is now in its final sorted position at index ${pivotIndex}.`, { pivotIndex, sortedIndices: [...sortedSet] }, { comparisons, swaps }));
    quickSort(lo, pivotIndex - 1);
    quickSort(pivotIndex + 1, hi);
  }

  if (n > 0) quickSort(0, n - 1);

  steps.push(step(arr, "done", `Sorting complete: [${arr.join(", ")}]. Comparisons: ${comparisons}, swaps: ${swaps}.`, { sortedIndices: range(0, n - 1) }, { comparisons, swaps }, true));
  return { operationLabel: "Quick Sort", steps };
}

export const quickSortOperation: OperationDef<SortInput, SortState> = {
  id: "quick-sort",
  label: "Quick Sort",
  description:
    "Pick a pivot, partition the array so smaller elements end up on its left and larger on its right, then recursively sort each side.",
  run: runQuickSort,
  complexity: {
    time: { best: "O(n log n) — balanced partitions", average: "O(n log n)", worst: "O(n²) — e.g. a sorted array with last-element pivoting" },
    space: "O(log n) average recursion depth, O(n) worst case",
    notes: ["Not stable. Typically faster in practice than Merge Sort despite the same average complexity, due to in-place partitioning."],
  },
  sourceByLanguage: {
    cpp: {
      code: `int partition(vector<int>& arr, int lo, int hi) {
    int pivot = arr[hi];
    int i = lo;
    for (int j = lo; j < hi; j++) {
        if (arr[j] < pivot) {
            swap(arr[i], arr[j]);
            i++;
        }
    }
    swap(arr[i], arr[hi]);
    return i;
}

void quickSort(vector<int>& arr, int lo, int hi) {
    if (lo >= hi) return;
    int p = partition(arr, lo, hi);
    quickSort(arr, lo, p - 1);
    quickSort(arr, p + 1, hi);
}`,
      lineMap: { "choose-pivot": 2, compare: 5, swap: 6, "swap-pivot": 10, "pivot-placed": 16, "mark-sorted": 15, done: 19 },
    },
    python: {
      code: `def partition(arr, lo, hi):
    pivot = arr[hi]
    i = lo
    for j in range(lo, hi):
        if arr[j] < pivot:
            arr[i], arr[j] = arr[j], arr[i]
            i += 1
    arr[i], arr[hi] = arr[hi], arr[i]
    return i

def quick_sort(arr, lo, hi):
    if lo >= hi:
        return
    p = partition(arr, lo, hi)
    quick_sort(arr, lo, p - 1)
    quick_sort(arr, p + 1, hi)`,
      lineMap: { "choose-pivot": 2, compare: 5, swap: 6, "swap-pivot": 8, "pivot-placed": 14, "mark-sorted": 13, done: 16 },
    },
    java: {
      code: `int partition(int[] arr, int lo, int hi) {
    int pivot = arr[hi];
    int i = lo;
    for (int j = lo; j < hi; j++) {
        if (arr[j] < pivot) {
            int temp = arr[i]; arr[i] = arr[j]; arr[j] = temp;
            i++;
        }
    }
    int temp = arr[i]; arr[i] = arr[hi]; arr[hi] = temp;
    return i;
}

void quickSort(int[] arr, int lo, int hi) {
    if (lo >= hi) return;
    int p = partition(arr, lo, hi);
    quickSort(arr, lo, p - 1);
    quickSort(arr, p + 1, hi);
}`,
      lineMap: { "choose-pivot": 2, compare: 5, swap: 6, "swap-pivot": 10, "pivot-placed": 16, "mark-sorted": 15, done: 19 },
    },
    c: {
      code: `int partition(int arr[], int lo, int hi) {
    int pivot = arr[hi];
    int i = lo;
    for (int j = lo; j < hi; j++) {
        if (arr[j] < pivot) {
            int temp = arr[i]; arr[i] = arr[j]; arr[j] = temp;
            i++;
        }
    }
    int temp = arr[i]; arr[i] = arr[hi]; arr[hi] = temp;
    return i;
}

void quickSort(int arr[], int lo, int hi) {
    if (lo >= hi) return;
    int p = partition(arr, lo, hi);
    quickSort(arr, lo, p - 1);
    quickSort(arr, p + 1, hi);
}`,
      lineMap: { "choose-pivot": 2, compare: 5, swap: 6, "swap-pivot": 10, "pivot-placed": 16, "mark-sorted": 15, done: 19 },
    },
  },
};
