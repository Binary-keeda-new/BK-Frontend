export interface RemoveDuplicatesState {
  array: number[];
  slow: number;
  fast: number | null;
  newLength: number | null;
}

export interface RemoveDuplicatesInput {
  array: number[];
}
