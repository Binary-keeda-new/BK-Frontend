import type { NodesById } from "../tree-shared";

export interface LcaState {
  nodesById: NodesById | null;
  rootId: number | null;
  highlightIds: number[];
  lcaId: number | null;
}

export interface LcaInput {
  nodesById: NodesById;
  rootId: number | null;
  v1: number;
  v2: number;
}
