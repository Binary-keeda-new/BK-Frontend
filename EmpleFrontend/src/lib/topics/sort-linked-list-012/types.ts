import type { LinkedListNode } from "@/lib/topics/linked-list/types";

export interface SortLL012State {
  originalNodes: LinkedListNode[];
  currentIndex: number | null;
  zeros: LinkedListNode[];
  ones: LinkedListNode[];
  twos: LinkedListNode[];
  resultNodes: LinkedListNode[] | null;
}

export interface SortLL012Input {
  nodes: LinkedListNode[];
}
