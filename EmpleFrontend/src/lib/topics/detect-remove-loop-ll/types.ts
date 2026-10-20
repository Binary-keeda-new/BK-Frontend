import type { LinkedListNode } from "@/lib/topics/linked-list/types";

export interface LoopState {
  nodes: LinkedListNode[];
  /** index the last node's `next` actually points to; null = no loop (normal tail) */
  loopToIndex: number | null;
  slowIndex: number | null;
  fastIndex: number | null;
  loopStartIndex: number | null;
}

export interface LoopInput {
  nodes: LinkedListNode[];
  loopToIndex: number | null;
}
