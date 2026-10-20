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

export function runHeapSort(input: SortInput): ExecutionTrace<SortState> {
  const arr = [...input.array];
  const n = arr.length;
  const steps: ExecutionStep<SortState>[] = [];
  let comparisons = 0;
  let swaps = 0;

  steps.push(step(arr, "start", `Starting Heap Sort on [${arr.join(", ")}]. First build a max-heap from the array.`));

  function siftDown(root: number, end: number) {
    while (true) {
      let largest = root;
      const left = 2 * root + 1;
      const right = 2 * root + 2;
      if (left < end) {
        comparisons++;
        steps.push(step(arr, "compare", `Comparing node arr[${root}]=${arr[root]} with left child arr[${left}]=${arr[left]}.`, { comparing: [root, left] }, { comparisons, swaps }));
        if (arr[left] > arr[largest]) largest = left;
      }
      if (right < end) {
        comparisons++;
        steps.push(step(arr, "compare", `Comparing current largest arr[${largest}]=${arr[largest]} with right child arr[${right}]=${arr[right]}.`, { comparing: [largest, right] }, { comparisons, swaps }));
        if (arr[right] > arr[largest]) largest = right;
      }
      if (largest === root) break;
      [arr[root], arr[largest]] = [arr[largest], arr[root]];
      swaps++;
      steps.push(step(arr, "swap", `Swap indices ${root} and ${largest} to restore the max-heap property.`, { swapping: [root, largest] }, { comparisons, swaps }));
      root = largest;
    }
  }

  for (let i = Math.floor(n / 2) - 1; i >= 0; i--) {
    steps.push(step(arr, "heapify-node", `Sift down the node at index ${i} while building the heap.`, { activeIndex: i }, { comparisons, swaps }));
    siftDown(i, n);
  }
  steps.push(step(arr, "heap-built", `Max-heap built: [${arr.join(", ")}]. The largest element is now at the root (index 0).`, {}, { comparisons, swaps }));

  const sortedSet: number[] = [];
  for (let end = n - 1; end > 0; end--) {
    [arr[0], arr[end]] = [arr[end], arr[0]];
    swaps++;
    sortedSet.unshift(end);
    steps.push(step(arr, "extract", `Swap the root (max = ${arr[end]}) with index ${end} — it's now in its final sorted position.`, { swapping: [0, end], sortedIndices: [...sortedSet] }, { comparisons, swaps }));
    siftDown(0, end);
  }
  if (n > 0) sortedSet.unshift(0);

  steps.push(step(arr, "done", `Sorting complete: [${arr.join(", ")}]. Comparisons: ${comparisons}, swaps: ${swaps}.`, { sortedIndices: [...sortedSet] }, { comparisons, swaps }, true));
  return { operationLabel: "Heap Sort", steps };
}

export const heapSortOperation: OperationDef<SortInput, SortState> = {
  id: "heap-sort",
  label: "Heap Sort",
  description:
    "Build a max-heap from the array (so the largest element sits at the root, index 0), then repeatedly swap the root to the end and re-heapify the shrinking prefix.",
  run: runHeapSort,
  complexity: {
    time: { single: "O(n log n) in every case — build-heap is O(n), then n extractions each costing O(log n)" },
    space: "O(1) — sorts in place using the array as the heap's own storage",
    notes: ["The array IS the binary heap: for index i, children live at 2i+1 and 2i+2. Not stable."],
  },
  sourceByLanguage: {
    cpp: {
      code: `void siftDown(vector<int>& arr, int root, int end) {
    while (true) {
        int largest = root;
        int left = 2 * root + 1, right = 2 * root + 2;
        if (left < end && arr[left] > arr[largest]) largest = left;
        if (right < end && arr[right] > arr[largest]) largest = right;
        if (largest == root) break;
        swap(arr[root], arr[largest]);
        root = largest;
    }
}

void heapSort(vector<int>& arr) {
    int n = arr.size();
    for (int i = n / 2 - 1; i >= 0; i--) siftDown(arr, i, n);
    for (int end = n - 1; end > 0; end--) {
        swap(arr[0], arr[end]);
        siftDown(arr, 0, end);
    }
}`,
      lineMap: { compare: 5, swap: 8, "heapify-node": 15, "heap-built": 16, extract: 17, done: 20 },
    },
    python: {
      code: `def sift_down(arr, root, end):
    while True:
        largest = root
        left, right = 2 * root + 1, 2 * root + 2
        if left < end and arr[left] > arr[largest]:
            largest = left
        if right < end and arr[right] > arr[largest]:
            largest = right
        if largest == root:
            break
        arr[root], arr[largest] = arr[largest], arr[root]
        root = largest

def heap_sort(arr):
    n = len(arr)
    for i in range(n // 2 - 1, -1, -1):
        sift_down(arr, i, n)
    for end in range(n - 1, 0, -1):
        arr[0], arr[end] = arr[end], arr[0]
        sift_down(arr, 0, end)
    return arr`,
      lineMap: { compare: 5, swap: 11, "heapify-node": 17, "heap-built": 18, extract: 19, done: 21 },
    },
    java: {
      code: `void siftDown(int[] arr, int root, int end) {
    while (true) {
        int largest = root;
        int left = 2 * root + 1, right = 2 * root + 2;
        if (left < end && arr[left] > arr[largest]) largest = left;
        if (right < end && arr[right] > arr[largest]) largest = right;
        if (largest == root) break;
        int temp = arr[root]; arr[root] = arr[largest]; arr[largest] = temp;
        root = largest;
    }
}

void heapSort(int[] arr) {
    int n = arr.length;
    for (int i = n / 2 - 1; i >= 0; i--) siftDown(arr, i, n);
    for (int end = n - 1; end > 0; end--) {
        int temp = arr[0]; arr[0] = arr[end]; arr[end] = temp;
        siftDown(arr, 0, end);
    }
}`,
      lineMap: { compare: 5, swap: 8, "heapify-node": 15, "heap-built": 16, extract: 17, done: 20 },
    },
    c: {
      code: `void siftDown(int arr[], int root, int end) {
    while (1) {
        int largest = root;
        int left = 2 * root + 1, right = 2 * root + 2;
        if (left < end && arr[left] > arr[largest]) largest = left;
        if (right < end && arr[right] > arr[largest]) largest = right;
        if (largest == root) break;
        int temp = arr[root]; arr[root] = arr[largest]; arr[largest] = temp;
        root = largest;
    }
}

void heapSort(int arr[], int n) {
    for (int i = n / 2 - 1; i >= 0; i--) siftDown(arr, i, n);
    for (int end = n - 1; end > 0; end--) {
        int temp = arr[0]; arr[0] = arr[end]; arr[end] = temp;
        siftDown(arr, 0, end);
    }
}`,
      lineMap: { compare: 5, swap: 8, "heapify-node": 14, "heap-built": 15, extract: 16, done: 19 },
    },
  },
};
