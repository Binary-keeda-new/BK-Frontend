export interface SequenceItem {
  value: number;
  source: "range" | "array";
}

export interface TwoMissingState {
  n: number;
  array: number[];
  sequence: SequenceItem[];
  processedIndex: number | null;
  phase: "xor" | "partition" | "done";
  xorAll: number;
  diffBit: number | null;
  x: number;
  y: number;
}

export interface TwoMissingInput {
  array: number[];
  n: number;
}
