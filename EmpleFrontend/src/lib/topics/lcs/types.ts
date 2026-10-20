export interface LCSState {
  s1: string;
  s2: string;
  dp: (number | null)[][];
  activeCell: [number, number] | null;
  matched: boolean | null;
}

export interface LCSInput {
  s1: string;
  s2: string;
}
