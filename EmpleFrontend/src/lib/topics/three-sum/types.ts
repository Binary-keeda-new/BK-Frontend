export interface ThreeSumState {
  sorted: number[];
  i: number | null;
  left: number | null;
  right: number | null;
  triplets: [number, number, number][];
}

export interface ThreeSumInput {
  array: number[];
}
