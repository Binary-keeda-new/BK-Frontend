import type { WeightedEdge } from "@/lib/topics/_shared/weightedGraph";

export interface MSTState {
  vertices: number[];
  edges: WeightedEdge[];
  directed: boolean;
  distances: Record<number, number>; // unused, kept for WeightedGraphVisualizer structural compatibility
  visited: number[];
  activeVertex: number | null;
  highlightEdge: [number, number] | null;
  frontier: number[];
  mstEdges: [number, number][];
  totalWeight: number;
  rejected: boolean;
}

export interface MSTInput {
  vertices: number[];
  edges: WeightedEdge[];
}
