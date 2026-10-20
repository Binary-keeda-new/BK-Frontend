import type { ExecutionStep, ExecutionTrace, OperationDef } from "@/lib/engine/types";
import type { MergeSortedInplaceState, MergeSortedInplaceInput } from "./types";

function step(
  arr1: number[],
  arr2: number[],
  gap: number | null,
  i: number | null,
  j: number | null,
  swapped: boolean,
  tag: string,
  explanation: string,
  isFinal = false
): ExecutionStep<MergeSortedInplaceState> {
  return { state: { arr1: [...arr1], arr2: [...arr2], gap, i, j, swapped }, tag, explanation, isFinal };
}

export function runMergeSortedInplace(input: MergeSortedInplaceInput): ExecutionTrace<MergeSortedInplaceState> {
  const arr1 = [...input.arr1];
  const arr2 = [...input.arr2];
  const n = arr1.length;
  const m = arr2.length;
  const total = n + m;
  const steps: ExecutionStep<MergeSortedInplaceState>[] = [];

  if (total === 0) {
    steps.push(step(arr1, arr2, null, null, null, false, "error", "Both arrays are empty.", true));
    return { operationLabel: "Merge Two Sorted Arrays (In Place)", steps };
  }

  const get = (idx: number) => (idx < n ? arr1[idx] : arr2[idx - n]);
  const set = (idx: number, val: number) => {
    if (idx < n) arr1[idx] = val;
    else arr2[idx - n] = val;
  };

  steps.push(step(arr1, arr2, null, null, null, false, "start", `Treat arr1 (length ${n}) and arr2 (length ${m}) as one conceptual array of length ${total}. Gap starts at ⌈${total}/2⌉.`));

  let gap = Math.ceil(total / 2);
  while (gap > 0) {
    steps.push(step(arr1, arr2, gap, null, null, false, "new-gap", `Gap = ${gap}. Compare every pair of elements ${gap} apart.`));
    let i = 0;
    let j = gap;
    while (j < total) {
      const vi = get(i);
      const vj = get(j);
      if (vi > vj) {
        set(i, vj);
        set(j, vi);
        steps.push(step(arr1, arr2, gap, i, j, true, "swap", `Position ${i} (${vi}) > position ${j} (${vj}) — swap them.`));
      } else {
        steps.push(step(arr1, arr2, gap, i, j, false, "compare", `Position ${i} (${vi}) ≤ position ${j} (${vj}) — already in order.`));
      }
      i++;
      j++;
    }
    gap = gap === 1 ? 0 : Math.ceil(gap / 2);
  }

  steps.push(step(arr1, arr2, null, null, null, false, "done", `Merge complete: arr1 = [${arr1.join(", ")}], arr2 = [${arr2.join(", ")}]. Together they hold every element in sorted order, using zero extra array space.`, true));
  return { operationLabel: "Merge Two Sorted Arrays (In Place)", steps };
}

export const mergeSortedInplaceOperation: OperationDef<MergeSortedInplaceInput, MergeSortedInplaceState> = {
  id: "merge-sorted-inplace",
  label: "Merge In Place (Gap Method)",
  description: "Merge two already-sorted arrays into sorted order without allocating a third array, using the Shell-sort-inspired 'gap method': compare-and-swap elements a shrinking gap apart, across both arrays treated as one.",
  run: runMergeSortedInplace,
  complexity: { time: { single: "O((n+m) log(n+m))" }, space: "O(1) extra — no auxiliary array" },
  sourceByLanguage: {
    cpp: {
      code: `void mergeInPlace(vector<int>& a, vector<int>& b) {
    int n = a.size(), m = b.size(), total = n + m;
    auto get = [&](int idx) { return idx < n ? a[idx] : b[idx - n]; };
    auto set = [&](int idx, int val) { if (idx < n) a[idx] = val; else b[idx - n] = val; };
    int gap = (total + 1) / 2;
    while (gap > 0) {
        for (int i = 0, j = gap; j < total; i++, j++) {
            if (get(i) > get(j)) {
                int tmp = get(i);
                set(i, get(j));
                set(j, tmp);
            }
        }
        gap = (gap == 1) ? 0 : (gap + 1) / 2;
    }
}`,
      lineMap: { start: 5, "new-gap": 6, compare: 8, swap: 9, done: 16 },
    },
    python: {
      code: `def merge_in_place(a, b):
    n, m = len(a), len(b)
    total = n + m
    def get(idx):
        return a[idx] if idx < n else b[idx - n]
    def set_(idx, val):
        if idx < n:
            a[idx] = val
        else:
            b[idx - n] = val
    gap = (total + 1) // 2
    while gap > 0:
        i, j = 0, gap
        while j < total:
            if get(i) > get(j):
                vi, vj = get(i), get(j)
                set_(i, vj)
                set_(j, vi)
            i += 1
            j += 1
        gap = 0 if gap == 1 else (gap + 1) // 2`,
      lineMap: { start: 11, "new-gap": 12, compare: 15, swap: 17, done: 21 },
    },
    java: {
      code: `void mergeInPlace(int[] a, int[] b) {
    int n = a.length, m = b.length, total = n + m;
    int gap = (total + 1) / 2;
    while (gap > 0) {
        for (int i = 0, j = gap; j < total; i++, j++) {
            int vi = (i < n) ? a[i] : b[i - n];
            int vj = (j < n) ? a[j] : b[j - n];
            if (vi > vj) {
                if (i < n) a[i] = vj; else b[i - n] = vj;
                if (j < n) a[j] = vi; else b[j - n] = vi;
            }
        }
        gap = (gap == 1) ? 0 : (gap + 1) / 2;
    }
}`,
      lineMap: { start: 3, "new-gap": 4, compare: 8, swap: 9, done: 15 },
    },
    c: {
      code: `void mergeInPlace(int a[], int n, int b[], int m) {
    int total = n + m;
    int gap = (total + 1) / 2;
    while (gap > 0) {
        for (int i = 0, j = gap; j < total; i++, j++) {
            int vi = (i < n) ? a[i] : b[i - n];
            int vj = (j < n) ? a[j] : b[j - n];
            if (vi > vj) {
                if (i < n) a[i] = vj; else b[i - n] = vj;
                if (j < n) a[j] = vi; else b[j - n] = vi;
            }
        }
        gap = (gap == 1) ? 0 : (gap + 1) / 2;
    }
}`,
      lineMap: { start: 3, "new-gap": 4, compare: 8, swap: 9, done: 15 },
    },
  },
};
