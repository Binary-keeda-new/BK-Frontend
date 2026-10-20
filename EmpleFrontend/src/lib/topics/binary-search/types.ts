export interface BinarySearchState {
  array: number[];
  left: number;
  right: number;
  mid: number | null;
  target: number;
  found: boolean | null;
  foundIndex: number | null;
}

export interface BinarySearchInput {
  array: number[];
  target: number;
}
