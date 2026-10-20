import type { NodesById } from "../tree-shared";

export interface SpiralState {
  nodesById: NodesById | null;
  rootId: number | null;
  highlightIds: number[];
  output: number[];
  stack1: number[];
  stack2: number[];
}

export interface SpiralInput {
  nodesById: NodesById;
  rootId: number | null;
}
