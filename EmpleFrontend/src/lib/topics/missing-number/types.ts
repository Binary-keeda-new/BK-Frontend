export interface MissingNumberState {
  array: number[];
  n: number;
  scanIndex: number | null;
  actualSum: number;
  expectedSum: number;
  missing: number | null;
}

export interface MissingNumberInput {
  array: number[];
  n: number;
}
