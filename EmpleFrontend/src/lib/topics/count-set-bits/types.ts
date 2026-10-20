export type CountMode = "naive" | "kernighan";

export interface CountSetBitsState {
  original: number;
  bits: number;
  mode: CountMode;
  displayValue: number;
  highlightPositions: number[];
  count: number;
}

export interface CountSetBitsInput {
  value: number;
}
