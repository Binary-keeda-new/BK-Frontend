import type { WeightedEdge, WeightedGraphState } from "@/lib/topics/_shared/weightedGraph";

export type BellmanFordState = WeightedGraphState & { negativeCycle: boolean | null; pass: number };

export interface BellmanFordInput {
  vertices: number[];
  edges: WeightedEdge[];
  directed: boolean;
  source: number;
}
