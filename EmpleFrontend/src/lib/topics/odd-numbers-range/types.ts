export interface OddNumbersState {
  start: number;
  end: number;
  current: number | null;
  isOdd: boolean | null;
  printed: number[];
}

export interface OddNumbersInput {
  start: number;
  end: number;
}
