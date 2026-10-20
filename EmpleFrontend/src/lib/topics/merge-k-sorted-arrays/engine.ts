import type { ExecutionStep, ExecutionTrace, OperationDef } from "@/lib/engine/types";
import type { HeapEntry, MergeKSortedState, MergeKSortedInput } from "./types";

function step(
  arrays: number[][],
  heap: HeapEntry[],
  merged: number[],
  highlightHeapIndices: number[],
  highlightKind: MergeKSortedState["highlightKind"],
  tag: string,
  explanation: string,
  isFinal = false
): ExecutionStep<MergeKSortedState> {
  return {
    state: { arrays: arrays.map((a) => [...a]), heap: heap.map((e) => ({ ...e })), merged: [...merged], highlightHeapIndices, highlightKind },
    tag,
    explanation,
    isFinal,
  };
}

/** Same sift-up/sift-down comparison-and-swap algorithm as the Heap topic's
 * engine (src/lib/topics/heap/engine.ts), adapted to compare HeapEntry
 * objects by `.value` instead of plain numbers — the underlying heap
 * mechanics (bubble up while smaller than parent, bubble down to the
 * smaller child) are identical. */
function isBetter(a: HeapEntry, b: HeapEntry): boolean {
  return a.value < b.value;
}

function siftUp(heap: HeapEntry[], index: number, arrays: number[][], merged: number[], steps: ExecutionStep<MergeKSortedState>[]) {
  while (index > 0) {
    const parent = Math.floor((index - 1) / 2);
    steps.push(
      step(arrays, heap, merged, [index, parent], "compare", "compare", `Comparing heap index ${index} (${heap[index].value}) with parent index ${parent} (${heap[parent].value}).`)
    );
    if (isBetter(heap[index], heap[parent])) {
      [heap[index], heap[parent]] = [heap[parent], heap[index]];
      steps.push(step(arrays, heap, merged, [index, parent], "swap", "swap", `Swapping — ${heap[parent].value} is smaller than its parent.`));
      index = parent;
    } else {
      break;
    }
  }
}

function siftDown(heap: HeapEntry[], index: number, arrays: number[][], merged: number[], steps: ExecutionStep<MergeKSortedState>[]) {
  const n = heap.length;
  while (true) {
    const left = 2 * index + 1;
    const right = 2 * index + 2;
    let best = index;
    if (left < n && isBetter(heap[left], heap[best])) best = left;
    if (right < n && isBetter(heap[right], heap[best])) best = right;
    steps.push(
      step(arrays, heap, merged, [index, left, right].filter((i) => i < n), "compare", "compare", `Comparing heap index ${index} with its children to find the smallest.`)
    );
    if (best === index) break;
    [heap[index], heap[best]] = [heap[best], heap[index]];
    steps.push(step(arrays, heap, merged, [index, best], "swap", "swap", `Swapping index ${index} and ${best} to restore the heap property.`));
    index = best;
  }
}

export function runMergeKSorted(input: MergeKSortedInput): ExecutionTrace<MergeKSortedState> {
  const arrays = input.arrays.map((a) => [...a]);
  const steps: ExecutionStep<MergeKSortedState>[] = [];
  const heap: HeapEntry[] = [];
  const merged: number[] = [];

  steps.push(step(arrays, heap, merged, [], "none", "start", `Initializing a min-heap with the first element of each of the ${arrays.length} arrays.`));

  for (let i = 0; i < arrays.length; i++) {
    if (arrays[i].length === 0) continue;
    heap.push({ value: arrays[i][0], arrayIndex: i, elementIndex: 0 });
    steps.push(step(arrays, heap, merged, [heap.length - 1], "new", "push-init", `Pushed ${arrays[i][0]} from array ${i}.`));
    siftUp(heap, heap.length - 1, arrays, merged, steps);
  }

  while (heap.length > 0) {
    const top = heap[0];
    steps.push(step(arrays, heap, merged, [0], "removed", "extract", `Extracting the minimum: ${top.value} (from array ${top.arrayIndex}).`));
    merged.push(top.value);
    const last = heap.pop()!;
    if (heap.length > 0) {
      heap[0] = last;
      steps.push(step(arrays, heap, merged, [0], "active", "move-last", "Moved the last heap element to the root — sift down to restore the heap property."));
      siftDown(heap, 0, arrays, merged, steps);
    }
    const nextIdx = top.elementIndex + 1;
    if (nextIdx < arrays[top.arrayIndex].length) {
      heap.push({ value: arrays[top.arrayIndex][nextIdx], arrayIndex: top.arrayIndex, elementIndex: nextIdx });
      steps.push(step(arrays, heap, merged, [heap.length - 1], "new", "push-next", `Pushed the next element (${arrays[top.arrayIndex][nextIdx]}) from array ${top.arrayIndex}.`));
      siftUp(heap, heap.length - 1, arrays, merged, steps);
    }
  }

  steps.push(step(arrays, heap, merged, [], "none", "done", `Merge complete: [${merged.join(", ")}].`, true));
  return { operationLabel: "Merge", steps };
}

export const mergeKSortedOperation: OperationDef<MergeKSortedInput, MergeKSortedState> = {
  id: "merge",
  label: "Merge",
  description:
    "Seed a min-heap with the first element of every array, then repeatedly extract the smallest and push in the next element from that same array.",
  run: runMergeKSorted,
  complexity: {
    time: { single: "O(N log k) — N total elements, k arrays, each heap operation is O(log k)" },
    space: "O(k) for the heap, O(N) for the merged output",
  },
  sourceByLanguage: {
    cpp: {
      code: `vector<int> mergeKSorted(vector<vector<int>>& arrays) {
    auto cmp = [](tuple<int,int,int>& a, tuple<int,int,int>& b) {
        return get<0>(a) > get<0>(b);
    };
    priority_queue<tuple<int,int,int>, vector<tuple<int,int,int>>, decltype(cmp)> heap(cmp);
    for (int i = 0; i < arrays.size(); i++) {
        if (!arrays[i].empty()) heap.push({arrays[i][0], i, 0});
    }
    vector<int> merged;
    while (!heap.empty()) {
        auto [value, arrIdx, elemIdx] = heap.top();
        heap.pop();
        merged.push_back(value);
        if (elemIdx + 1 < (int)arrays[arrIdx].size()) {
            heap.push({arrays[arrIdx][elemIdx + 1], arrIdx, elemIdx + 1});
        }
    }
    return merged;
}`,
      lineMap: { start: 1, "push-init": 7, extract: 12, "push-next": 15, done: 18 },
    },
    python: {
      code: `import heapq

def merge_k_sorted(arrays):
    heap = []
    for i, arr in enumerate(arrays):
        if arr:
            heapq.heappush(heap, (arr[0], i, 0))
    merged = []
    while heap:
        value, arr_idx, elem_idx = heapq.heappop(heap)
        merged.append(value)
        if elem_idx + 1 < len(arrays[arr_idx]):
            heapq.heappush(heap, (arrays[arr_idx][elem_idx + 1], arr_idx, elem_idx + 1))
    return merged`,
      lineMap: { start: 3, "push-init": 7, extract: 10, "push-next": 13, done: 14 },
    },
    java: {
      code: `import java.util.*;

int[] mergeKSorted(int[][] arrays) {
    PriorityQueue<int[]> heap = new PriorityQueue<>((a, b) -> a[0] - b[0]);
    for (int i = 0; i < arrays.length; i++) {
        if (arrays[i].length > 0) heap.offer(new int[]{arrays[i][0], i, 0});
    }
    List<Integer> merged = new ArrayList<>();
    while (!heap.isEmpty()) {
        int[] top = heap.poll();
        int value = top[0], arrIdx = top[1], elemIdx = top[2];
        merged.add(value);
        if (elemIdx + 1 < arrays[arrIdx].length) {
            heap.offer(new int[]{arrays[arrIdx][elemIdx + 1], arrIdx, elemIdx + 1});
        }
    }
    return merged.stream().mapToInt(Integer::intValue).toArray();
}`,
      lineMap: { start: 3, "push-init": 6, extract: 10, "push-next": 14, done: 17 },
    },
    c: {
      code: `typedef struct { int value; int arrIdx; int elemIdx; } Entry;

void siftUp(Entry heap[], int i) {
    while (i > 0) {
        int parent = (i - 1) / 2;
        if (heap[i].value < heap[parent].value) {
            Entry tmp = heap[i]; heap[i] = heap[parent]; heap[parent] = tmp;
            i = parent;
        } else break;
    }
}

void siftDown(Entry heap[], int size, int i) {
    while (1) {
        int left = 2 * i + 1, right = 2 * i + 2, best = i;
        if (left < size && heap[left].value < heap[best].value) best = left;
        if (right < size && heap[right].value < heap[best].value) best = right;
        if (best == i) break;
        Entry tmp = heap[i]; heap[i] = heap[best]; heap[best] = tmp;
        i = best;
    }
}

int mergeKSorted(int* arrays[], int sizes[], int k, int merged[]) {
    Entry heap[100];
    int heapSize = 0;
    for (int i = 0; i < k; i++) {
        if (sizes[i] > 0) {
            heap[heapSize] = (Entry){arrays[i][0], i, 0};
            siftUp(heap, heapSize);
            heapSize++;
        }
    }
    int mergedCount = 0;
    while (heapSize > 0) {
        Entry top = heap[0];
        merged[mergedCount++] = top.value;
        heap[0] = heap[--heapSize];
        siftDown(heap, heapSize, 0);
        if (top.elemIdx + 1 < sizes[top.arrIdx]) {
            heap[heapSize] = (Entry){arrays[top.arrIdx][top.elemIdx + 1], top.arrIdx, top.elemIdx + 1};
            siftUp(heap, heapSize);
            heapSize++;
        }
    }
    return mergedCount;
}`,
      lineMap: { start: 24, "push-init": 29, extract: 36, "push-next": 41, done: 46, compare: 6, swap: 7, "move-last": 38 },
    },
  },
};
