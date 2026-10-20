import type { NodesById } from "../tree-shared";

export interface BalancedState {
  nodesById: NodesById | null;
  rootId: number | null;
  highlightIds: number[];
  balanceFactors: Record<number, number>;
  isBalanced: boolean | null;
}

export interface CheckBalancedInput {
  nodesById: NodesById;
  rootId: number | null;
}

export interface BuildBalancedInput {
  array: number[];
}
