export interface HeapEntry {
  value: number;
  arrayIndex: number;
  elementIndex: number;
}

export interface MergeKSortedState {
  arrays: number[][];
  heap: HeapEntry[];
  merged: number[];
  highlightHeapIndices: number[];
  highlightKind: "none" | "active" | "compare" | "swap" | "new" | "removed";
}

export interface MergeKSortedInput {
  arrays: number[][];
}
