export interface FloydWarshallState {
  vertices: number[];
  matrix: number[][]; // Infinity = no known path; matrix[i][i] = 0
  k: number | null;
  i: number | null;
  j: number | null;
  improved: boolean;
}

export interface FloydWarshallInput {
  vertices: number[];
  edges: { from: number; to: number; weight: number }[];
}
