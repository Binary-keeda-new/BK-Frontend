export type Cell = "empty" | "fresh" | "rotten";

export interface RottenOrangesState {
  grid: Cell[][];
  minute: number;
  freshRemaining: number;
  justRotted: [number, number][];
  result: number | null; // null while in progress; -1 if unreachable fresh remains
}

export interface RottenOrangesInput {
  grid: Cell[][];
}
