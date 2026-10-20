export interface MergeSortedInplaceState {
  arr1: number[];
  arr2: number[];
  gap: number | null;
  i: number | null;
  j: number | null;
  swapped: boolean;
}

export interface MergeSortedInplaceInput {
  arr1: number[];
  arr2: number[];
}
