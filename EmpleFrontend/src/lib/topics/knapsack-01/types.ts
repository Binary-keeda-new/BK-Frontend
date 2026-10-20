export interface KnapsackState {
  weights: number[];
  values: number[];
  capacity: number;
  dp: (number | null)[][];
  activeCell: [number, number] | null;
  included: boolean | null;
}

export interface KnapsackInput {
  weights: number[];
  values: number[];
  capacity: number;
}
