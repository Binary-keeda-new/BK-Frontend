export interface AllocatePagesState {
  pages: number[];
  students: number;
  low: number;
  high: number;
  mid: number | null;
  feasible: boolean | null;
  answer: number | null;
}

export interface AllocatePagesInput {
  pages: number[];
  students: number;
}
