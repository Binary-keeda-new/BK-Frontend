import type { NodesById } from "../tree-shared";

export interface HeightState {
  nodesById: NodesById | null;
  rootId: number | null;
  highlightIds: number[];
  computedHeights: Record<number, number>;
  resultHeight: number | null;
}

export interface HeightInput {
  nodesById: NodesById;
  rootId: number | null;
}
