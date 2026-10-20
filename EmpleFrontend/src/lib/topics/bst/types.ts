export interface BSTNode {
  id: number;
  value: number;
  left: number | null;
  right: number | null;
}

export interface BSTState {
  nodesById: Record<number, BSTNode>;
  rootId: number | null;
  highlightIds: number[];
  highlightKind: "none" | "active" | "compare" | "new" | "removed" | "found";
}

export interface InsertInput {
  nodesById: Record<number, BSTNode>;
  rootId: number | null;
  value: number;
  newId: number;
}

export interface SearchInput {
  nodesById: Record<number, BSTNode>;
  rootId: number | null;
  target: number;
}

export interface DeleteInput {
  nodesById: Record<number, BSTNode>;
  rootId: number | null;
  value: number;
}

export interface TraverseInput {
  nodesById: Record<number, BSTNode>;
  rootId: number | null;
}
