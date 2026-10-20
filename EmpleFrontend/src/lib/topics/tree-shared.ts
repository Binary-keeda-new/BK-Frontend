import type { ExecutionStep } from "@/lib/engine/types";

export interface TreeNode {
  id: number;
  value: number;
  left: number | null;
  right: number | null;
}

export type NodesById = Record<number, TreeNode>;

export function cloneNodes(nodesById: NodesById): NodesById {
  const out: NodesById = {};
  for (const k in nodesById) out[k] = { ...nodesById[k] };
  return out;
}

/** Shared seed tree reused by most tree-algorithm topics: inserting
 * 50,30,70,20,40,60,80,10,25 into a BST, in that order. Height 3,
 * intentionally a little lopsided (left-heavy under 20) but still
 * balanced overall, so Height/Diameter/LCA/Kth-smallest have something
 * non-trivial to compute. */
export function seedTree(): { nodesById: NodesById; rootId: number; nextId: number } {
  const nodesById: NodesById = {
    1: { id: 1, value: 50, left: 2, right: 3 },
    2: { id: 2, value: 30, left: 4, right: 5 },
    3: { id: 3, value: 70, left: 6, right: 7 },
    4: { id: 4, value: 20, left: 8, right: 9 },
    5: { id: 5, value: 40, left: null, right: null },
    6: { id: 6, value: 60, left: null, right: null },
    7: { id: 7, value: 80, left: null, right: null },
    8: { id: 8, value: 10, left: null, right: null },
    9: { id: 9, value: 25, left: null, right: null },
  };
  return { nodesById, rootId: 1, nextId: 10 };
}

/** A deliberately skewed (unbalanced) seed tree: inserting 1,2,3,4,5 in
 * ascending order into a BST degenerates into a right-leaning chain. */
export function skewedSeedTree(): { nodesById: NodesById; rootId: number; nextId: number } {
  const nodesById: NodesById = {
    1: { id: 1, value: 1, left: null, right: 2 },
    2: { id: 2, value: 2, left: null, right: 3 },
    3: { id: 3, value: 3, left: null, right: 4 },
    4: { id: 4, value: 4, left: null, right: 5 },
    5: { id: 5, value: 5, left: null, right: null },
  };
  return { nodesById, rootId: 1, nextId: 6 };
}

export function makeStep<TState>(state: TState, tag: string, explanation: string, isFinal = false): ExecutionStep<TState> {
  return { state, tag, explanation, isFinal };
}

export function inorderValues(nodesById: NodesById, rootId: number | null): number[] {
  const out: number[] = [];
  function visit(id: number | null) {
    if (id === null) return;
    const node = nodesById[id];
    visit(node.left);
    out.push(node.value);
    visit(node.right);
  }
  visit(rootId);
  return out;
}
