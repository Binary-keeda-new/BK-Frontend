export interface MatrixOpState {
  matrix: number[][];
  highlightKind: "none" | "active" | "new" | "removed";
  highlightCells: [number, number][];
}

export interface InsertRowInput {
  matrix: number[][];
  rowIndex: number;
  values: number[];
}

export interface DeleteRowInput {
  matrix: number[][];
  rowIndex: number;
}

export interface UpdateCellInput {
  matrix: number[][];
  row: number;
  col: number;
  value: number;
}
