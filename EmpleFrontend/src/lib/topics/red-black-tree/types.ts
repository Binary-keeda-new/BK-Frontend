export type RBColor = "red" | "black";

export interface RBNode {
  id: number;
  value: number;
  color: RBColor;
  parent: number | null;
  left: number | null; // null = NIL leaf (implicitly black)
  right: number | null; // null = NIL leaf (implicitly black)
}

export interface RedBlackTreeState {
  nodesById: Record<number, RBNode>;
  rootId: number | null;
  highlightIds: number[];
  highlightKind: "none" | "active" | "compare" | "new" | "removed" | "violation" | "rotate" | "recolor";
  /** Optional extra explanatory line, e.g. naming which RB property was violated/restored. */
  explanationDetail?: string;
}

export interface InsertInput {
  nodesById: Record<number, RBNode>;
  rootId: number | null;
  value: number;
  newId: number;
}

export interface SearchInput {
  nodesById: Record<number, RBNode>;
  rootId: number | null;
  target: number;
}

export interface DeleteInput {
  nodesById: Record<number, RBNode>;
  rootId: number | null;
  value: number;
}
