export type Cell = "empty" | "fresh" | "rotten";

export interface RottenOrangesState {
  grid: Cell[][];
  minute: number;
  freshRemaining: number;
  /** Cells that have turned rotten so far during the CURRENT minute; resets to
   * [] when a new minute begins. */
  justRotted: [number, number][];
  result: number | null; // null while in progress; -1 if unreachable fresh remains
  /** The rotten cell currently being dequeued and processed (its 4 neighbors
   * are being examined). */
  currentCell: [number, number] | null;
  /** The neighbor cell currently under the bounds/fresh branching check. */
  checkingCell: [number, number] | null;
  /** Outcome of that branching check: true = it was fresh and got rotted,
   * false = it failed the check (out of bounds / not fresh), null = no active check. */
  checkPass: boolean | null;
}

export interface RottenOrangesInput {
  grid: Cell[][];
}
