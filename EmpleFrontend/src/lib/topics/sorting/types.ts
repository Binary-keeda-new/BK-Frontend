export interface SortState {
  array: number[];
  comparing: number[];
  swapping: number[];
  /** indices that are in their final sorted position */
  sortedIndices: number[];
  /** secondary pointer highlight — e.g. current key (insertion) or current min (selection) */
  activeIndex: number | null;
  note?: string;
  /** active sub-range boundaries, used by merge sort / quick sort to show the current partition/merge window */
  rangeStart?: number;
  rangeEnd?: number;
  /** current pivot index, used by quick sort */
  pivotIndex?: number;
}

export interface SortInput {
  array: number[];
}
