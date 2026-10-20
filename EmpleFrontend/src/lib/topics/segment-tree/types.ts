export interface SegTreeNode {
  id: number;
  lo: number;
  hi: number;
  sum: number;
  left: number | null;
  right: number | null;
}

export interface SegmentTreeState {
  array: number[];
  nodesById: Record<number, SegTreeNode>;
  rootId: number | null;
  highlightIds: number[];
  highlightKind: "none" | "active" | "visit" | "new" | "updated" | "compare";
  queryRange: [number, number] | null;
  queryResult: number | null;
}

export interface BuildInput {
  array: number[];
}

export interface QueryInput {
  array: number[];
  nodesById: Record<number, SegTreeNode>;
  rootId: number | null;
  l: number;
  r: number;
}

export interface UpdateInput {
  array: number[];
  nodesById: Record<number, SegTreeNode>;
  rootId: number | null;
  index: number;
  value: number;
}
