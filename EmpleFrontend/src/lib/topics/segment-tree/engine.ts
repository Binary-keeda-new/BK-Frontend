import type { ExecutionStep, ExecutionTrace } from "@/lib/engine/types";
import type { SegmentTreeState, SegTreeNode, BuildInput, QueryInput, UpdateInput } from "./types";

function cloneNodes(nodesById: Record<number, SegTreeNode>): Record<number, SegTreeNode> {
  const out: Record<number, SegTreeNode> = {};
  for (const k in nodesById) out[k] = { ...nodesById[k] };
  return out;
}

function step(
  array: number[],
  nodesById: Record<number, SegTreeNode>,
  rootId: number | null,
  tag: string,
  explanation: string,
  highlightIds: number[] = [],
  highlightKind: SegmentTreeState["highlightKind"] = "active",
  queryRange: [number, number] | null = null,
  queryResult: number | null = null,
  isFinal = false
): ExecutionStep<SegmentTreeState> {
  return {
    state: { array: [...array], nodesById: cloneNodes(nodesById), rootId, highlightIds, highlightKind, queryRange, queryResult },
    tag,
    explanation,
    isFinal,
  };
}

function buildTreeStructure(array: number[]): { nodesById: Record<number, SegTreeNode>; rootId: number } {
  const nodesById: Record<number, SegTreeNode> = {};
  let nextId = 1;
  function build(lo: number, hi: number): number {
    const id = nextId++;
    if (lo === hi) {
      nodesById[id] = { id, lo, hi, sum: array[lo], left: null, right: null };
      return id;
    }
    const mid = Math.floor((lo + hi) / 2);
    const leftId = build(lo, mid);
    const rightId = build(mid + 1, hi);
    nodesById[id] = { id, lo, hi, sum: nodesById[leftId].sum + nodesById[rightId].sum, left: leftId, right: rightId };
    return id;
  }
  const rootId = build(0, array.length - 1);
  return { nodesById, rootId };
}

export function runBuild(input: BuildInput): ExecutionTrace<SegmentTreeState> {
  const array = [...input.array];
  const steps: ExecutionStep<SegmentTreeState>[] = [];

  if (array.length === 0) {
    steps.push(step(array, {}, null, "error", "The array is empty — nothing to build.", [], "none", null, null, true));
    return { operationLabel: "Build", steps };
  }

  const { nodesById, rootId } = buildTreeStructure(array);
  steps.push(step(array, nodesById, rootId, "start", `Building a segment tree over indices [0, ${array.length - 1}].`, [], "none"));

  function narrate(id: number) {
    const node = nodesById[id];
    if (node.left === null) {
      steps.push(step(array, nodesById, rootId, "leaf", `Leaf node for index ${node.lo}: sum = ${node.sum}.`, [id], "new"));
      return;
    }
    const left = nodesById[node.left];
    const right = nodesById[node.right!];
    steps.push(
      step(array, nodesById, rootId, "visit", `Node [${node.lo}, ${node.hi}] splits into [${left.lo}, ${left.hi}] and [${right.lo}, ${right.hi}].`, [id], "active")
    );
    narrate(node.left);
    narrate(node.right!);
    steps.push(
      step(array, nodesById, rootId, "combine", `Node [${node.lo}, ${node.hi}] sum = ${left.sum} + ${right.sum} = ${node.sum}.`, [id], "new")
    );
  }
  narrate(rootId);

  steps.push(
    step(array, nodesById, rootId, "done", `Segment tree built. Root covers [0, ${array.length - 1}] with total sum ${nodesById[rootId].sum}.`, [rootId], "new", null, null, true)
  );
  return { operationLabel: "Build", steps };
}

export function runQuery(input: QueryInput): ExecutionTrace<SegmentTreeState> {
  const { array, nodesById, rootId, l, r } = input;
  const steps: ExecutionStep<SegmentTreeState>[] = [];

  if (rootId === null) {
    steps.push(step(array, {}, null, "error", "Build the segment tree first.", [], "none", null, null, true));
    return { operationLabel: "Query", steps };
  }
  if (l < 0 || r >= array.length || l > r) {
    steps.push(step(array, nodesById, rootId, "error", `Invalid range [${l}, ${r}] for an array of length ${array.length}.`, [], "none", null, null, true));
    return { operationLabel: "Query", steps };
  }

  steps.push(step(array, nodesById, rootId, "start", `Querying the sum of range [${l}, ${r}].`, [], "none", [l, r]));

  function query(id: number): number {
    const node = nodesById[id];
    if (node.hi < l || node.lo > r) {
      steps.push(step(array, nodesById, rootId, "skip", `Node [${node.lo}, ${node.hi}] is entirely outside [${l}, ${r}] — skip it.`, [id], "none", [l, r]));
      return 0;
    }
    if (node.lo >= l && node.hi <= r) {
      steps.push(step(array, nodesById, rootId, "full-match", `Node [${node.lo}, ${node.hi}] is entirely inside [${l}, ${r}] — use its sum directly: ${node.sum}.`, [id], "active", [l, r]));
      return node.sum;
    }
    steps.push(step(array, nodesById, rootId, "partial", `Node [${node.lo}, ${node.hi}] partially overlaps [${l}, ${r}] — recurse into both children.`, [id], "compare", [l, r]));
    const leftSum = query(node.left!);
    const rightSum = query(node.right!);
    const total = leftSum + rightSum;
    steps.push(
      step(array, nodesById, rootId, "combine-query", `Combining children of [${node.lo}, ${node.hi}]: ${leftSum} + ${rightSum} = ${total}.`, [id], "active", [l, r])
    );
    return total;
  }

  const result = query(rootId);
  steps.push(step(array, nodesById, rootId, "done", `Query complete. Sum of range [${l}, ${r}] = ${result}.`, [], "active", [l, r], result, true));
  return { operationLabel: "Query", steps };
}

export function runUpdate(input: UpdateInput): ExecutionTrace<SegmentTreeState> {
  const { rootId, index, value } = input;
  const array = [...input.array];
  const nodesById = cloneNodes(input.nodesById);
  const steps: ExecutionStep<SegmentTreeState>[] = [];

  if (rootId === null) {
    steps.push(step(array, {}, null, "error", "Build the segment tree first.", [], "none", null, null, true));
    return { operationLabel: "Update", steps };
  }
  if (index < 0 || index >= array.length) {
    steps.push(step(array, nodesById, rootId, "error", `Index ${index} is out of bounds [0, ${array.length - 1}].`, [], "none", null, null, true));
    return { operationLabel: "Update", steps };
  }

  const oldValue = array[index];
  array[index] = value;
  steps.push(step(array, nodesById, rootId, "start", `Updating index ${index}: ${oldValue} → ${value}.`, [], "active"));

  function update(id: number) {
    const node = { ...nodesById[id] };
    if (node.lo === node.hi) {
      node.sum = value;
      nodesById[id] = node;
      steps.push(step(array, nodesById, rootId, "update-leaf", `Leaf for index ${index} updated: sum = ${value}.`, [id], "updated"));
      return;
    }
    const mid = Math.floor((node.lo + node.hi) / 2);
    if (index <= mid) update(node.left!);
    else update(node.right!);
    const updated = { ...nodesById[id] };
    updated.sum = nodesById[updated.left!].sum + nodesById[updated.right!].sum;
    nodesById[id] = updated;
    steps.push(step(array, nodesById, rootId, "recompute", `Node [${updated.lo}, ${updated.hi}] sum recomputed: ${updated.sum}.`, [id], "updated"));
  }
  update(rootId);

  steps.push(step(array, nodesById, rootId, "done", `Update complete. Root sum is now ${nodesById[rootId].sum}.`, [rootId], "updated", null, null, true));
  return { operationLabel: "Update", steps };
}
