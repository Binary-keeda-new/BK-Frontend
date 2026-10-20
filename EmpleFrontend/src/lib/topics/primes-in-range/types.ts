export interface PrimesInRangeState {
  limit: number;
  l: number;
  r: number;
  sieve: boolean[]; // true = marked composite
  currentPrime: number | null;
  markingMultiple: number | null;
  primesInRange: number[];
  phase: "sieve" | "extract" | "done";
}

export interface PrimesInRangeInput {
  l: number;
  r: number;
}
