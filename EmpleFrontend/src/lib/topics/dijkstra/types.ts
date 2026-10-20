import type { WeightedEdge, WeightedGraphState } from "@/lib/topics/_shared/weightedGraph";

export type DijkstraState = WeightedGraphState;

export interface DijkstraInput {
  vertices: number[];
  edges: WeightedEdge[];
  directed: boolean;
  source: number;
}
