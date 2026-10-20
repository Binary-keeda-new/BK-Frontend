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
    isFinal,
  };
}

export function runRadixSort(input: SortInput): ExecutionTrace<SortState> {
  const arr = [...input.array];
  const n = arr.length;
  const steps: ExecutionStep<SortState>[] = [];

  if (arr.some((v) => v < 0 || !Number.isInteger(v))) {
    steps.push(
      step(arr, "error", "This Radix Sort implementation only supports non-negative integers. Remove negative or decimal values and try again.", {}, true)
    );
    return { operationLabel: "Radix Sort", steps };
  }

  const maxVal = n > 0 ? Math.max(...arr) : 0;
  steps.push(step(arr, "start", `Starting Radix Sort (LSD) on [${arr.join(", ")}]. Largest value is ${maxVal}, so we need digit passes from the ones place upward.`));

  let exp = 1;
  let passNum = 0;
  while (Math.floor(maxVal / exp) > 0) {
    passNum++;
    const buckets: number[][] = Array.from({ length: 10 }, () => []);
    steps.push(step(arr, "pass-start", `Pass ${passNum}: sort by the digit at place value ${exp}.`));

    for (let i = 0; i < n; i++) {
      const digit = Math.floor(arr[i] / exp) % 10;
      buckets[digit].push(arr[i]);
      steps.push(step(arr, "bucket", `arr[${i}] = ${arr[i]} has digit ${digit} at this place — put it in bucket ${digit}.`, { activeIndex: i }));
    }

    let idx = 0;
    for (let d = 0; d < 10; d++) {
      for (const val of buckets[d]) {
        arr[idx] = val;
        steps.push(step(arr, "collect", `Collecting bucket ${d}: place ${val} at index ${idx}.`, { swapping: [idx] }));
        idx++;
      }
    }
    steps.push(step(arr, "pass-done", `Pass ${passNum} complete: [${arr.join(", ")}].`));
    exp *= 10;
  }

  steps.push(step(arr, "done", `Sorting complete: [${arr.join(", ")}].`, { sortedIndices: range(0, n - 1) }, true));
  return { operationLabel: "Radix Sort", steps };
}

export const radixSortOperation: OperationDef<SortInput, SortState> = {
  id: "radix-sort",
  label: "Radix Sort",
  description:
    "Sort non-negative integers digit by digit, from the ones place upward, using 10 stable buckets (0-9) at each pass instead of comparing elements directly.",
  run: runRadixSort,
  complexity: {
    time: { single: "O(d·(n + b)) — d digit passes, each doing an O(n + b) bucket pass (b = 10 buckets); effectively O(n) for fixed-width integers" },
    space: "O(n + b) for the buckets",
    notes: [
      "This implementation supports only non-negative integers — negative numbers and decimals are rejected with a validation error.",
      "Unlike comparison sorts, Radix Sort never compares two elements directly, so it isn't bounded by the O(n log n) comparison-sort lower bound.",
    ],
  },
  sourceByLanguage: {
    cpp: {
      code: `void radixSort(vector<int>& arr) {
    int maxVal = *max_element(arr.begin(), arr.end());
    for (int exp = 1; maxVal / exp > 0; exp *= 10) {
        vector<vector<int>> buckets(10);
        for (int val : arr) {
            buckets[(val / exp) % 10].push_back(val);
        }
        int idx = 0;
        for (int d = 0; d < 10; d++) {
            for (int val : buckets[d]) {
                arr[idx++] = val;
            }
        }
    }
}`,
      lineMap: { start: 2, "pass-start": 3, bucket: 6, collect: 11, "pass-done": 14, done: 15 },
    },
    python: {
      code: `def radix_sort(arr):
    max_val = max(arr)
    exp = 1
    while max_val // exp > 0:
        buckets = [[] for _ in range(10)]
        for val in arr:
            buckets[(val // exp) % 10].append(val)
        idx = 0
        for d in range(10):
            for val in buckets[d]:
                arr[idx] = val
                idx += 1
        exp *= 10
    return arr`,
      lineMap: { start: 2, "pass-start": 4, bucket: 7, collect: 11, "pass-done": 13, done: 14 },
    },
    java: {
      code: `void radixSort(int[] arr) {
    int maxVal = Arrays.stream(arr).max().getAsInt();
    for (int exp = 1; maxVal / exp > 0; exp *= 10) {
        List<List<Integer>> buckets = new ArrayList<>();
        for (int d = 0; d < 10; d++) buckets.add(new ArrayList<>());
        for (int val : arr) {
            buckets.get((val / exp) % 10).add(val);
        }
        int idx = 0;
        for (int d = 0; d < 10; d++) {
            for (int val : buckets.get(d)) {
                arr[idx++] = val;
            }
        }
    }
}`,
      lineMap: { start: 2, "pass-start": 3, bucket: 7, collect: 12, "pass-done": 15, done: 16 },
    },
    c: {
      code: `void radixSort(int arr[], int n) {
    int maxVal = arr[0];
    for (int i = 1; i < n; i++) if (arr[i] > maxVal) maxVal = arr[i];
    for (int exp = 1; maxVal / exp > 0; exp *= 10) {
        int buckets[10][MAX_N];
        int counts[10] = {0};
        for (int i = 0; i < n; i++) {
            int d = (arr[i] / exp) % 10;
            buckets[d][counts[d]++] = arr[i];
        }
        int idx = 0;
        for (int d = 0; d < 10; d++) {
            for (int j = 0; j < counts[d]; j++) {
                arr[idx++] = buckets[d][j];
            }
        }
    }
}`,
      lineMap: { start: 3, "pass-start": 4, bucket: 9, collect: 13, "pass-done": 17, done: 18 },
    },
  },
};
