export interface EditDistanceState {
  s1: string;
  s2: string;
  dp: (number | null)[][];
  activeCell: [number, number] | null;
  operation: "match" | "insert" | "delete" | "replace" | null;
}

export interface EditDistanceInput {
  s1: string;
  s2: string;
}
