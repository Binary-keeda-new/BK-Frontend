export interface SlidingWindowState {
  array: number[];
  windowStart: number;
  windowEnd: number;
  windowSum: number;
  sums: number[];
  /** Index that just left the window on this step (null outside a slide step). */
  removedIndex: number | null;
  /** Index that just entered the window on this step (null outside a slide step). */
  addedIndex: number | null;
}

export interface SlidingWindowInput {
  array: number[];
  k: number;
}
