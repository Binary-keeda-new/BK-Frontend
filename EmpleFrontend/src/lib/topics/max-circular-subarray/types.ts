export interface MaxCircularState {
  array: number[];
  phase: "normal" | "inverted" | "combine" | "done";
  currentStart: number;
  currentEnd: number;
  currentSum: number;
  bestSum: number;
  activeIndex: number | null;
  normalMax: number | null;
  minSubarray: number | null;
  totalSum: number | null;
  result: number | null;
}

export interface MaxCircularInput {
  array: number[];
}
