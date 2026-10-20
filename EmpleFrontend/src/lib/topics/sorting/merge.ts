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
  opts: Partial<Pick<SortState, "comparing" | "swapping" | "sortedIndices" | "activeIndex" | "rangeStart" | "rangeEnd">> = {},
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
    },
    tag,
    explanation,
    metrics,
    isFinal,
  };
}

export function runMergeSort(input: SortInput): ExecutionTrace<SortState> {
  const arr = [...input.array];
  const n = arr.length;
  const steps: ExecutionStep<SortState>[] = [];
  let comparisons = 0;

  steps.push(step(arr, "start", `Starting Merge Sort on [${arr.join(", ")}].`));

  function merge(lo: number, mid: number, hi: number) {
    const left = arr.slice(lo, mid + 1);
    const right = arr.slice(mid + 1, hi + 1);
    steps.push(
      step(arr, "merge-start", `Merging [${left.join(",")}] (indices ${lo}-${mid}) with [${right.join(",")}] (indices ${mid + 1}-${hi}).`, {
        rangeStart: lo,
        rangeEnd: hi,
      }, { comparisons })
    );
    let i = 0;
    let j = 0;
    let k = lo;
    while (i < left.length && j < right.length) {
      comparisons++;
      steps.push(
        step(arr, "compare", `Comparing ${left[i]} and ${right[j]}.`, { comparing: [lo + i, mid + 1 + j], rangeStart: lo, rangeEnd: hi }, { comparisons })
      );
      if (left[i] <= right[j]) {
        arr[k] = left[i];
        steps.push(step(arr, "place", `${left[i]} ≤ ${right[j]} — place ${left[i]} at index ${k}.`, { swapping: [k], rangeStart: lo, rangeEnd: hi }, { comparisons }));
        i++;
      } else {
        arr[k] = right[j];
        steps.push(step(arr, "place", `${right[j]} < ${left[i]} — place ${right[j]} at index ${k}.`, { swapping: [k], rangeStart: lo, rangeEnd: hi }, { comparisons }));
        j++;
      }
      k++;
    }
    while (i < left.length) {
      arr[k] = left[i];
      steps.push(step(arr, "place", `Copying remaining ${left[i]} to index ${k}.`, { swapping: [k], rangeStart: lo, rangeEnd: hi }, { comparisons }));
      i++;
      k++;
    }
    while (j < right.length) {
      arr[k] = right[j];
      steps.push(step(arr, "place", `Copying remaining ${right[j]} to index ${k}.`, { swapping: [k], rangeStart: lo, rangeEnd: hi }, { comparisons }));
      j++;
      k++;
    }
    const sorted = lo === 0 && hi === n - 1 ? range(0, n - 1) : [];
    steps.push(
      step(arr, "merge-done", `Range [${lo}, ${hi}] merged: [${arr.slice(lo, hi + 1).join(",")}].`, { rangeStart: lo, rangeEnd: hi, sortedIndices: sorted }, { comparisons })
    );
  }

  function mergeSortRange(lo: number, hi: number) {
    if (lo >= hi) return;
    const mid = Math.floor((lo + hi) / 2);
    steps.push(step(arr, "split", `Splitting [${lo}, ${hi}] into [${lo}, ${mid}] and [${mid + 1}, ${hi}].`, { rangeStart: lo, rangeEnd: hi }, { comparisons }));
    mergeSortRange(lo, mid);
    mergeSortRange(mid + 1, hi);
    merge(lo, mid, hi);
  }

  if (n > 0) mergeSortRange(0, n - 1);

  steps.push(step(arr, "done", `Sorting complete: [${arr.join(", ")}]. Comparisons: ${comparisons}.`, { sortedIndices: range(0, n - 1) }, { comparisons }, true));
  return { operationLabel: "Merge Sort", steps };
}

export const mergeSortOperation: OperationDef<SortInput, SortState> = {
  id: "merge-sort",
  label: "Merge Sort",
  description:
    "Recursively split the array in half until each piece has one element, then merge sorted halves back together in order.",
  run: runMergeSort,
  complexity: {
    time: { single: "O(n log n) in every case — the split is always balanced" },
    space: "O(n) for the temporary left/right buffers",
    notes: ["Stable sort. The guaranteed O(n log n) bound (no O(n²) worst case) is its main advantage over simpler sorts."],
  },
  sourceByLanguage: {
    cpp: {
      code: `void merge(vector<int>& arr, int lo, int mid, int hi) {
    vector<int> left(arr.begin() + lo, arr.begin() + mid + 1);
    vector<int> right(arr.begin() + mid + 1, arr.begin() + hi + 1);
    int i = 0, j = 0, k = lo;
    while (i < (int)left.size() && j < (int)right.size()) {
        if (left[i] <= right[j]) arr[k++] = left[i++];
        else arr[k++] = right[j++];
    }
    while (i < (int)left.size()) arr[k++] = left[i++];
    while (j < (int)right.size()) arr[k++] = right[j++];
}

void mergeSort(vector<int>& arr, int lo, int hi) {
    if (lo >= hi) return;
    int mid = (lo + hi) / 2;
    mergeSort(arr, lo, mid);
    mergeSort(arr, mid + 1, hi);
    merge(arr, lo, mid, hi);
}`,
      lineMap: { "merge-start": 1, compare: 6, place: 6, split: 15, "merge-done": 11, done: 19 },
    },
    python: {
      code: `def merge(arr, lo, mid, hi):
    left = arr[lo:mid + 1]
    right = arr[mid + 1:hi + 1]
    i = j = 0
    k = lo
    while i < len(left) and j < len(right):
        if left[i] <= right[j]:
            arr[k] = left[i]
            i += 1
        else:
            arr[k] = right[j]
            j += 1
        k += 1
    while i < len(left):
        arr[k] = left[i]
        i += 1
        k += 1
    while j < len(right):
        arr[k] = right[j]
        j += 1
        k += 1

def merge_sort(arr, lo, hi):
    if lo >= hi:
        return
    mid = (lo + hi) // 2
    merge_sort(arr, lo, mid)
    merge_sort(arr, mid + 1, hi)
    merge(arr, lo, mid, hi)`,
      lineMap: { "merge-start": 1, compare: 7, place: 8, split: 26, "merge-done": 21, done: 29 },
    },
    java: {
      code: `void merge(int[] arr, int lo, int mid, int hi) {
    int[] left = Arrays.copyOfRange(arr, lo, mid + 1);
    int[] right = Arrays.copyOfRange(arr, mid + 1, hi + 1);
    int i = 0, j = 0, k = lo;
    while (i < left.length && j < right.length) {
        if (left[i] <= right[j]) arr[k++] = left[i++];
        else arr[k++] = right[j++];
    }
    while (i < left.length) arr[k++] = left[i++];
    while (j < right.length) arr[k++] = right[j++];
}

void mergeSort(int[] arr, int lo, int hi) {
    if (lo >= hi) return;
    int mid = (lo + hi) / 2;
    mergeSort(arr, lo, mid);
    mergeSort(arr, mid + 1, hi);
    merge(arr, lo, mid, hi);
}`,
      lineMap: { "merge-start": 1, compare: 6, place: 6, split: 15, "merge-done": 11, done: 19 },
    },
    c: {
      code: `void merge(int arr[], int lo, int mid, int hi) {
    int left[hi - lo + 1], right[hi - lo + 1];
    int n1 = mid - lo + 1, n2 = hi - mid;
    for (int x = 0; x < n1; x++) left[x] = arr[lo + x];
    for (int x = 0; x < n2; x++) right[x] = arr[mid + 1 + x];
    int i = 0, j = 0, k = lo;
    while (i < n1 && j < n2) {
        if (left[i] <= right[j]) arr[k++] = left[i++];
        else arr[k++] = right[j++];
    }
    while (i < n1) arr[k++] = left[i++];
    while (j < n2) arr[k++] = right[j++];
}

void mergeSort(int arr[], int lo, int hi) {
    if (lo >= hi) return;
    int mid = (lo + hi) / 2;
    mergeSort(arr, lo, mid);
    mergeSort(arr, mid + 1, hi);
    merge(arr, lo, mid, hi);
}`,
      lineMap: { "merge-start": 1, compare: 8, place: 8, split: 17, "merge-done": 13, done: 21 },
    },
  },
};
