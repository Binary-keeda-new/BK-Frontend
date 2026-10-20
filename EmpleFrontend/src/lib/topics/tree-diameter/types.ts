import type { NodesById } from "../tree-shared";

export interface DiameterState {
  nodesById: NodesById | null;
  rootId: number | null;
  highlightIds: number[];
  computedHeights: Record<number, number>;
  bestDiameter: number;
  bestNodeId: number | null;
}

export interface DiameterInput {
  nodesById: NodesById;
  rootId: number | null;
}
