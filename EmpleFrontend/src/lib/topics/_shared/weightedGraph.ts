export interface WeightedEdge {
  from: number;
  to: number;
  weight: number;
}

export interface WeightedGraphState {
  vertices: number[];
  edges: WeightedEdge[];
  directed: boolean;
  /** current best-known distance from the source; Infinity means "unknown so far" */
  distances: Record<number, number>;
  visited: number[];
  activeVertex: number | null;
  highlightEdge: [number, number] | null;
  frontier: number[];
}

export function weightedNeighbors(edges: WeightedEdge[], directed: boolean, u: number): WeightedEdge[] {
  const out: WeightedEdge[] = [];
  for (const e of edges) {
    if (e.from === u) out.push(e);
    else if (!directed && e.to === u) out.push({ from: u, to: e.from, weight: e.weight });
  }
  return out;
}
