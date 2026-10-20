export interface SubsetsBitwiseState {
  array: number[];
  mask: number | null;
  selectedIndices: number[];
  subsets: number[][];
}

export interface SubsetsBitwiseInput {
  array: number[];
}
