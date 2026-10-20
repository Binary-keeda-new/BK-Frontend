import type { ExecutionStep, ExecutionTrace, OperationDef } from "@/lib/engine/types";
import type { MedianState, MedianInput } from "./types";

function isSorted(arr: number[]): boolean {
  for (let i = 1; i < arr.length; i++) if (arr[i] < arr[i - 1]) return false;
  return true;
}

function step(
  array1: number[],
  array2: number[],
  merged: number[],
  tag: string,
  explanation: string,
  i: number | null,
  j: number | null,
  median: number | null = null,
  isFinal = false
): ExecutionStep<MedianState> {
  return { state: { array1: [...array1], array2: [...array2], merged: [...merged], i, j, median }, tag, explanation, isFinal };
}

export function runMedian(input: MedianInput): ExecutionTrace<MedianState> {
  const a = [...input.array1];
  const b = [...input.array2];
  const steps: ExecutionStep<MedianState>[] = [];

  if (!isSorted(a) || !isSorted(b)) {
    steps.push(step(a, b, [], "error", "Both arrays must already be sorted for this merge technique to work.", null, null, null, true));
    return { operationLabel: "Find Median", steps };
  }
  if (a.length === 0 && b.length === 0) {
    steps.push(step(a, b, [], "error", "At least one array must be non-empty.", null, null, null, true));
    return { operationLabel: "Find Median", steps };
  }

  const merged: number[] = [];
  let i = 0;
  let j = 0;
  steps.push(step(a, b, merged, "start", `Merging both sorted arrays into one, the same way Merge Sort combines two sorted halves.`, i, j));

  while (i < a.length && j < b.length) {
    if (a[i] <= b[j]) {
      merged.push(a[i]);
      steps.push(step(a, b, merged, "compare-merge", `${a[i]} (array 1, index ${i}) ≤ ${b[j]} (array 2, index ${j}) — take it.`, i, j));
      i++;
    } else {
      merged.push(b[j]);
      steps.push(step(a, b, merged, "compare-merge", `${b[j]} (array 2, index ${j}) < ${a[i]} (array 1, index ${i}) — take it.`, i, j));
      j++;
    }
  }
  while (i < a.length) {
    merged.push(a[i]);
    steps.push(step(a, b, merged, "compare-merge", `Array 2 is exhausted — append the rest of array 1, starting with ${a[i]}.`, i, j));
    i++;
  }
  while (j < b.length) {
    merged.push(b[j]);
    steps.push(step(a, b, merged, "compare-merge", `Array 1 is exhausted — append the rest of array 2, starting with ${b[j]}.`, i, j));
    j++;
  }

  const n = merged.length;
  let median: number;
  let medianExplanation: string;
  if (n % 2 === 1) {
    median = merged[(n - 1) / 2];
    medianExplanation = `${n} total elements (odd) — the median is the middle value, merged[${(n - 1) / 2}] = ${median}.`;
  } else {
    const lo = merged[n / 2 - 1];
    const hi = merged[n / 2];
    median = (lo + hi) / 2;
    medianExplanation = `${n} total elements (even) — the median is the average of the two middle values: (${lo} + ${hi}) / 2 = ${median}.`;
  }

  steps.push(step(a, b, merged, "done", medianExplanation, null, null, median, true));
  return { operationLabel: "Find Median", steps };
}

export const medianOperation: OperationDef<MedianInput, MedianState> = {
  id: "find",
  label: "Find Median",
  description: "Merge two sorted arrays and read off the middle value(s) — a clear O(m+n) approach to finding the median of their combination.",
  run: runMedian,
  complexity: {
    time: { single: "O(m + n) for this merge-based approach" },
    space: "O(m + n) for the merged array",
    notes: [
      "This visualizer shows the simple, easy-to-follow merge technique. The textbook-optimal solution runs in O(log(min(m, n))) by binary-searching directly for the correct partition point across both arrays without ever merging them — a significantly trickier technique, not shown here.",
    ],
  },
  sourceByLanguage: {
    cpp: {
      code: `double findMedian(vector<int>& a, vector<int>& b) {
    vector<int> merged;
    int i = 0, j = 0;
    while (i < a.size() && j < b.size()) {
        if (a[i] <= b[j]) merged.push_back(a[i++]);
        else merged.push_back(b[j++]);
    }
    while (i < a.size()) merged.push_back(a[i++]);
    while (j < b.size()) merged.push_back(b[j++]);

    int n = merged.size();
    if (n % 2 == 1) return merged[n / 2];
    return (merged[n / 2 - 1] + merged[n / 2]) / 2.0;
}`,
      lineMap: { start: 2, "compare-merge": 5, done: 12 },
    },
    python: {
      code: `def find_median(a, b):
    merged = []
    i = j = 0
    while i < len(a) and j < len(b):
        if a[i] <= b[j]:
            merged.append(a[i]); i += 1
        else:
            merged.append(b[j]); j += 1
    merged.extend(a[i:])
    merged.extend(b[j:])

    n = len(merged)
    if n % 2 == 1:
        return merged[n // 2]
    return (merged[n // 2 - 1] + merged[n // 2]) / 2`,
      lineMap: { start: 2, "compare-merge": 5, done: 13 },
    },
    java: {
      code: `double findMedian(int[] a, int[] b) {
    int[] merged = new int[a.length + b.length];
    int i = 0, j = 0, k = 0;
    while (i < a.length && j < b.length) {
        if (a[i] <= b[j]) merged[k++] = a[i++];
        else merged[k++] = b[j++];
    }
    while (i < a.length) merged[k++] = a[i++];
    while (j < b.length) merged[k++] = b[j++];

    int n = merged.length;
    if (n % 2 == 1) return merged[n / 2];
    return (merged[n / 2 - 1] + merged[n / 2]) / 2.0;
}`,
      lineMap: { start: 2, "compare-merge": 5, done: 12 },
    },
    c: {
      code: `double findMedian(int a[], int m, int b[], int n) {
    int merged[1000];
    int i = 0, j = 0, k = 0;
    while (i < m && j < n) {
        if (a[i] <= b[j]) merged[k++] = a[i++];
        else merged[k++] = b[j++];
    }
    while (i < m) merged[k++] = a[i++];
    while (j < n) merged[k++] = b[j++];

    if (k % 2 == 1) return merged[k / 2];
    return (merged[k / 2 - 1] + merged[k / 2]) / 2.0;
}`,
      lineMap: { start: 2, "compare-merge": 5, done: 11 },
    },
  },
};
