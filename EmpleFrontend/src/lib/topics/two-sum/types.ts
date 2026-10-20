export interface TwoSumState {
  array: number[];
  target: number;
  currentIndex: number | null;
  complement: number | null;
  seenValues: number[];
  foundIndices: [number, number] | null;
}

export interface TwoSumInput {
  array: number[];
  target: number;
}
