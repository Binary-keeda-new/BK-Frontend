export type LinkedListVariant = "singly" | "doubly" | "circular";

export interface LinkedListNode {
  id: number;
  value: number;
}

export interface LinkedListState {
  nodes: LinkedListNode[];
  highlightIds: number[];
  highlightKind: "none" | "active" | "new" | "removed" | "compare";
  /** A node that has been allocated (e.g. `new Node(value)`) but not yet
   * linked into the chain. Rendered in a separate staging area so node
   * creation is visible as its own moment, distinct from the pointer
   * rewiring that attaches it. */
  pendingNode?: LinkedListNode | null;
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
