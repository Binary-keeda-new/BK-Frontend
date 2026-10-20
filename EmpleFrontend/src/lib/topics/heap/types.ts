export type HeapMode = "min" | "max";

export interface HeapState {
  heap: number[];
  highlightIndices: number[];
  highlightKind: "none" | "active" | "compare" | "swap" | "new" | "removed";
  mode: HeapMode;
  resultValue?: number;
}

export interface InsertInput {
  heap: number[];
  mode: HeapMode;
  value: number;
}

export interface ExtractInput {
  heap: number[];
  mode: HeapMode;
}

export interface PeekInput {
  heap: number[];
  mode: HeapMode;
}

export interface BuildInput {
  array: number[];
  mode: HeapMode;
}
