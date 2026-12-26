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

export function runInsertionSort(input: SortInput): ExecutionTrace<SortState> {
  const arr = [...input.array];
  const n = arr.length;
  const steps: ExecutionStep<SortState>[] = [];
  let comparisons = 0;
  let shifts = 0;

  steps.push(step(arr, "start", `Starting Insertion Sort on [${arr.join(", ")}]. Index 0 is trivially sorted.`, { sortedIndices: n > 0 ? [0] : [] }));

  for (let i = 1; i < n; i++) {
    const key = arr[i];
    let j = i - 1;
    steps.push(
      step(arr, "key", `Picking up key = ${key} from index ${i}. Everything before it is already sorted.`, {
        activeIndex: i,
        sortedIndices: range(0, i - 1),
      }, { comparisons, shifts })
    );

    while (j >= 0 && arr[j] > key) {
      comparisons++;
      steps.push(
        step(arr, "compare", `Comparing key ${key} with arr[${j}] = ${arr[j]} — it's larger, so it must shift right.`, {
          comparing: [j],
          activeIndex: i,
          sortedIndices: range(0, i - 1),
        }, { comparisons, shifts })
      );
      arr[j + 1] = arr[j];
      shifts++;
      steps.push(
        step(arr, "shift", `Shifted ${arr[j]} from index ${j} to index ${j + 1}.`, {
          swapping: [j, j + 1],
          sortedIndices: range(0, i - 1),
        }, { comparisons, shifts })
      );
      j--;
    }
    if (j >= 0) {
      comparisons++;
      steps.push(
        step(arr, "compare", `Comparing key ${key} with arr[${j}] = ${arr[j]} — not larger, stop shifting.`, {
          comparing: [j],
          activeIndex: i,
          sortedIndices: range(0, i - 1),
        }, { comparisons, shifts })
      );
    }
    arr[j + 1] = key;
    steps.push(
      step(arr, "place", `Placing key ${key} into its correct slot at index ${j + 1}.`, {
        activeIndex: j + 1,
        sortedIndices: range(0, i),
      }, { comparisons, shifts })
    );
  }

  steps.push(
    step(arr, "done", `Sorting complete: [${arr.join(", ")}]. Total comparisons: ${comparisons}, shifts: ${shifts}.`, {
      sortedIndices: range(0, n - 1),
    }, { comparisons, shifts }, true)
  );

  return { operationLabel: "Insertion Sort", steps };
}

export const insertionSortOperation: OperationDef<SortInput, SortState> = {
  id: "insertion-sort",
  label: "Insertion Sort",
  description:
    "Grow a sorted prefix one element at a time: take the next element as the 'key' and shift larger sorted elements right until the key's correct slot is found.",
  run: runInsertionSort,
  complexity: {
    time: { best: "O(n) — already sorted", average: "O(n²)", worst: "O(n²) — reverse sorted" },
    space: "O(1)",
    notes: ["Stable sort. Efficient for small or nearly-sorted arrays."],
  },
  sourceByLanguage: {
    cpp: {
      code: `#include <iostream>
using namespace std;

void insertionSort(int arr[], int n);

int main() {
    int arr[] = {12, 11, 13, 5, 6};
    int n = 5;
    insertionSort(arr, n);
    for (int i = 0; i < n; i++) cout << arr[i] << " ";
    cout << endl;
    return 0;
}

void insertionSort(int arr[], int n) {
    for (int i = 1; i < n; i++) {
        int key = arr[i];
        int j = i - 1;
        while (j >= 0 && arr[j] > key) {
            arr[j + 1] = arr[j];
            j--;
        }
        arr[j + 1] = key;
    }
}`,
      lineMap: { start: 6, key: 17, compare: 19, shift: 20, place: 23, done: 25 },
    },
    python: {
      code: `def insertion_sort(arr):
    for i in range(1, len(arr)):
        key = arr[i]
        j = i - 1
        while j >= 0 and arr[j] > key:
            arr[j + 1] = arr[j]
            j -= 1
        arr[j + 1] = key
    return arr`,
      lineMap: { start: 1, key: 3, compare: 5, shift: 6, place: 8, done: 9 },
    },
    java: {
      code: `public class Main {
    public static void main(String[] args) {
        int[] arr = {12, 11, 13, 5, 6};
        insertionSort(arr);
        for (int v : arr) System.out.print(v + " ");
        System.out.println();
    }

    static void insertionSort(int[] arr) {
        for (int i = 1; i < arr.length; i++) {
            int key = arr[i];
            int j = i - 1;
            while (j >= 0 && arr[j] > key) {
                arr[j + 1] = arr[j];
                j--;
            }
            arr[j + 1] = key;
        }
    }
}`,
      lineMap: { start: 2, key: 11, compare: 13, shift: 14, place: 17, done: 19 },
    },
    c: {
      code: `#include <stdio.h>

void insertionSort(int arr[], int n);

int main() {
    int arr[] = {12, 11, 13, 5, 6};
    int n = 5;
    insertionSort(arr, n);
    for (int i = 0; i < n; i++) printf("%d ", arr[i]);
    printf("\\n");
    return 0;
}

void insertionSort(int arr[], int n) {
    for (int i = 1; i < n; i++) {
        int key = arr[i];
        int j = i - 1;
        while (j >= 0 && arr[j] > key) {
            arr[j + 1] = arr[j];
            j--;
        }
        arr[j + 1] = key;
    }
}`,
      lineMap: { start: 5, key: 16, compare: 18, shift: 19, place: 22, done: 24 },
    },
  },
};
