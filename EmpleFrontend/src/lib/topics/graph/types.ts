export interface GraphState {
  vertices: number[];
  edges: [number, number][]; // each pair [u, v]; undirected edges are stored once
  directed: boolean;
  visited: number[];
  activeVertex: number | null;
  frontier: number[]; // current BFS queue contents OR current DFS stack contents
  order: number[]; // traversal order discovered so far
  highlightEdge: [number, number] | null;
}

export interface AddVertexInput {
  vertices: number[];
  edges: [number, number][];
  directed: boolean;
  newVertex: number;
}

export interface AddEdgeInput {
  vertices: number[];
  edges: [number, number][];
  directed: boolean;
  from: number;
  to: number;
}

export interface RemoveEdgeInput {
  vertices: number[];
  edges: [number, number][];
  directed: boolean;
  from: number;
  to: number;
}

export interface TraversalInput {
  vertices: number[];
  edges: [number, number][];
  directed: boolean;
  start: number;
}
