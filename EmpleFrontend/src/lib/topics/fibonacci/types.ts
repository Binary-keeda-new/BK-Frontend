export interface FibonacciState {
  sequence: number[];
  newIndex: number | null;
  sourceIndices: [number, number] | null;
}

export interface FibonacciInput {
  n: number;
}
