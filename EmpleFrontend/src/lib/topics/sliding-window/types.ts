export interface SlidingWindowState {
  array: number[];
  windowStart: number;
  windowEnd: number;
  windowSum: number;
  sums: number[];
}

export interface SlidingWindowInput {
  array: number[];
  k: number;
}
