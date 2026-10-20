export type LinkedListVariant = "singly" | "doubly" | "circular";

export interface LinkedListNode {
  id: number;
  value: number;
}

export interface LinkedListState {
  nodes: LinkedListNode[];
  highlightIds: number[];
  highlightKind: "none" | "active" | "new" | "removed" | "compare";
}

export interface InsertInput {
  nodes: LinkedListNode[];
  index: number;
  value: number;
  newId: number;
}

export interface DeleteInput {
  nodes: LinkedListNode[];
  index: number;
}

export interface SearchInput {
  nodes: LinkedListNode[];
  target: number;
}

export interface TraverseInput {
  nodes: LinkedListNode[];
}
