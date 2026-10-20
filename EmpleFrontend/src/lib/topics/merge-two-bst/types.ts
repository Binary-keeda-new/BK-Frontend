import type { NodesById } from "../tree-shared";

export interface MergeBstState {
  nodesByIdA: NodesById | null;
  rootIdA: number | null;
  nodesByIdB: NodesById | null;
  rootIdB: number | null;
  arrayA: number[];
  arrayB: number[];
  merged: number[];
  highlightA: number[];
  highlightB: number[];
}

export interface MergeBstInput {
  nodesByIdA: NodesById;
  rootIdA: number | null;
  nodesByIdB: NodesById;
  rootIdB: number | null;
}
