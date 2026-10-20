export interface KadaneState {
  array: number[];
  currentStart: number;
  currentEnd: number;
  currentSum: number;
  bestStart: number;
  bestEnd: number;
  bestSum: number;
  activeIndex: number | null;
  decision: "extend" | "restart" | null;
}

export interface KadaneInput {
  array: number[];
}
