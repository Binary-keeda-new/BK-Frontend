export interface RotateMatrixState {
  matrix: number[][];
  phase: "original" | "transpose" | "reverse" | "done";
  highlightCells: [number, number][];
}

export interface RotateMatrixInput {
  matrix: number[][];
}
