export type Interval = [number, number];

export interface MergeIntervalsState {
  sorted: Interval[];
  merged: Interval[];
  currentIndex: number | null;
}

export interface MergeIntervalsInput {
  intervals: Interval[];
}
