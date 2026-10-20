import type { NodesById } from "../tree-shared";

export interface KthSmallestState {
  nodesById: NodesById | null;
  rootId: number | null;
  highlightIds: number[];
  visitedCount: number;
  resultValue: number | null;
}

export interface KthSmallestInput {
  nodesById: NodesById;
  rootId: number | null;
  k: number;
}
