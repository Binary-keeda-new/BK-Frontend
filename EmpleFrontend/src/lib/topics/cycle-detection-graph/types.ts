export interface CycleDetectionState {
  vertices: number[];
  edges: [number, number][];
  directed: boolean;
  visited: number[];
  activeVertex: number | null;
  frontier: number[]; // recursion stack (directed) / current DFS path (undirected)
  order: number[]; // DFS visit order so far
  highlightEdge: [number, number] | null;
  cycleFound: boolean | null;
}

export interface CycleDetectionInput {
  vertices: number[];
  edges: [number, number][];
  directed: boolean;
}
