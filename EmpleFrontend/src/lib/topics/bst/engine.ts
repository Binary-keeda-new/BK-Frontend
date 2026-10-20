import type { ExecutionStep, ExecutionTrace } from "@/lib/engine/types";
import type { BSTState, BSTNode, InsertInput, SearchInput, DeleteInput, TraverseInput } from "./types";

function step(
  nodesById: Record<number, BSTNode>,
  rootId: number | null,
  tag: string,
  explanation: string,
  highlightIds: number[] = [],
  highlightKind: BSTState["highlightKind"] = "none",
  isFinal = false
): ExecutionStep<BSTState> {
  const cloned: Record<number, BSTNode> = {};
  for (const id in nodesById) cloned[id] = { ...nodesById[id] };
  return { state: { nodesById: cloned, rootId, highlightIds, highlightKind }, tag, explanation, isFinal };
}

function replaceChild(
  nodesById: Record<number, BSTNode>,
  rootId: number | null,
  parentId: number | null,
  oldChildId: number,
  newChildId: number | null
): number | null {
  if (parentId === null) {
    return newChildId;
  }
  const parent = { ...nodesById[parentId] };
  if (parent.left === oldChildId) parent.left = newChildId;
  else parent.right = newChildId;
  nodesById[parentId] = parent;
  return rootId;
}

export function runInsert(input: InsertInput): ExecutionTrace<BSTState> {
  const nodesById = { ...input.nodesById };
  let rootId = input.rootId;
  const { value, newId } = input;
  const steps: ExecutionStep<BSTState>[] = [];

  if (rootId === null) {
    nodesById[newId] = { id: newId, value, left: null, right: null };
    rootId = newId;
    steps.push(step(nodesById, rootId, "insert-root", `Tree is empty — ${value} becomes the root.`, [newId], "new", true));
    return { operationLabel: "Insert", steps };
  }

  steps.push(step(nodesById, rootId, "start", `Inserting ${value}. Start comparing at the root.`, [rootId], "active"));

  let currentId = rootId;
  while (true) {
    const current = nodesById[currentId];
    steps.push(step(nodesById, rootId, "compare", `Comparing ${value} with node ${current.value}.`, [currentId], "compare"));

    if (value === current.value) {
      steps.push(
        step(nodesById, rootId, "duplicate", `${value} already exists — BST insert is a no-op for duplicate keys.`, [currentId], "found", true)
      );
      return { operationLabel: "Insert", steps };
    }

    if (value < current.value) {
      if (current.left === null) {
        nodesById[newId] = { id: newId, value, left: null, right: null };
        nodesById[currentId] = { ...current, left: newId };
        steps.push(
          step(nodesById, rootId, "attach-left", `${value} < ${current.value} — attach as the left child.`, [currentId, newId], "new", true)
        );
        return { operationLabel: "Insert", steps };
      }
      steps.push(step(nodesById, rootId, "go-left", `${value} < ${current.value} — move to the left child.`, [current.left], "active"));
      currentId = current.left;
    } else {
      if (current.right === null) {
        nodesById[newId] = { id: newId, value, left: null, right: null };
        nodesById[currentId] = { ...current, right: newId };
        steps.push(
          step(nodesById, rootId, "attach-right", `${value} > ${current.value} — attach as the right child.`, [currentId, newId], "new", true)
        );
        return { operationLabel: "Insert", steps };
      }
      steps.push(step(nodesById, rootId, "go-right", `${value} > ${current.value} — move to the right child.`, [current.right], "active"));
      currentId = current.right;
    }
  }
}

export function runSearch(input: SearchInput): ExecutionTrace<BSTState> {
  const { nodesById, rootId, target } = input;
  const steps: ExecutionStep<BSTState>[] = [];

  if (rootId === null) {
    steps.push(step(nodesById, rootId, "not-found", "The tree is empty.", [], "none", true));
    return { operationLabel: "Search", steps };
  }

  steps.push(step(nodesById, rootId, "start", `Searching for ${target}, starting at the root.`, [rootId], "active"));

  let currentId: number | null = rootId;
  while (currentId !== null) {
    const current: BSTNode = nodesById[currentId];
    steps.push(step(nodesById, rootId, "compare", `Comparing ${target} with node ${current.value}.`, [currentId], "compare"));

    if (target === current.value) {
      steps.push(step(nodesById, rootId, "found", `Found ${target}!`, [currentId], "found", true));
      return { operationLabel: "Search", steps };
    }
    if (target < current.value) {
      steps.push(step(nodesById, rootId, "go-left", `${target} < ${current.value} — move to the left child.`, current.left !== null ? [current.left] : [], "active"));
      currentId = current.left;
    } else {
      steps.push(step(nodesById, rootId, "go-right", `${target} > ${current.value} — move to the right child.`, current.right !== null ? [current.right] : [], "active"));
      currentId = current.right;
    }
  }

  steps.push(step(nodesById, rootId, "not-found", `${target} is not in the tree.`, [], "none", true));
  return { operationLabel: "Search", steps };
}

export function runDelete(input: DeleteInput): ExecutionTrace<BSTState> {
  const nodesById = { ...input.nodesById };
  let rootId = input.rootId;
  const { value } = input;
  const steps: ExecutionStep<BSTState>[] = [];

  if (rootId === null) {
    steps.push(step(nodesById, rootId, "not-found", "The tree is empty. Nothing to delete.", [], "none", true));
    return { operationLabel: "Delete", steps };
  }

  steps.push(step(nodesById, rootId, "start", `Searching for ${value} to delete.`, [rootId], "active"));

  let currentId: number | null = rootId;
  let parentId: number | null = null;
  while (currentId !== null && nodesById[currentId].value !== value) {
    steps.push(step(nodesById, rootId, "compare", `Comparing ${value} with node ${nodesById[currentId].value}.`, [currentId], "compare"));
    parentId = currentId;
    currentId = value < nodesById[currentId].value ? nodesById[currentId].left : nodesById[currentId].right;
  }

  if (currentId === null) {
    steps.push(step(nodesById, rootId, "not-found", `${value} is not in the tree. Nothing to delete.`, [], "none", true));
    return { operationLabel: "Delete", steps };
  }

  steps.push(step(nodesById, rootId, "found-target", `Found ${value} — determine how many children it has.`, [currentId], "found"));
  const target = nodesById[currentId];

  if (target.left === null && target.right === null) {
    rootId = replaceChild(nodesById, rootId, parentId, currentId, null);
    delete nodesById[currentId];
    steps.push(step(nodesById, rootId, "delete-leaf", `${value} is a leaf — remove it directly.`, [], "removed", true));
    return { operationLabel: "Delete", steps };
  }

  if (target.left === null || target.right === null) {
    const childId = target.left !== null ? target.left : target.right;
    rootId = replaceChild(nodesById, rootId, parentId, currentId, childId);
    delete nodesById[currentId];
    steps.push(
      step(nodesById, rootId, "delete-one-child", `${value} has one child — splice it up into ${value}'s place.`, childId !== null ? [childId] : [], "removed", true)
    );
    return { operationLabel: "Delete", steps };
  }

  // Two children: find the inorder successor (leftmost node of the right subtree).
  steps.push(step(nodesById, rootId, "find-successor", `${value} has two children — find its inorder successor (smallest value in its right subtree).`, [target.right as number], "active"));

  let succParentId = currentId;
  let succId = target.right as number;
  while (nodesById[succId].left !== null) {
    steps.push(step(nodesById, rootId, "traverse-successor", `Moving left to find the smallest value: now at ${nodesById[succId].value}.`, [succId], "active"));
    succParentId = succId;
    succId = nodesById[succId].left as number;
  }

  const successorValue = nodesById[succId].value;
  steps.push(step(nodesById, rootId, "copy-successor", `Copying successor value ${successorValue} into the node being deleted.`, [currentId, succId], "new"));
  nodesById[currentId] = { ...nodesById[currentId], value: successorValue };

  const succRight = nodesById[succId].right;
  if (succParentId === currentId) {
    nodesById[currentId] = { ...nodesById[currentId], right: succRight };
  } else {
    nodesById[succParentId] = { ...nodesById[succParentId], left: succRight };
  }
  delete nodesById[succId];

  steps.push(step(nodesById, rootId, "remove-successor", `Removed the original successor node. ${value} is now replaced by ${successorValue}.`, [currentId], "removed", true));
  return { operationLabel: "Delete", steps };
}

function makeTraversal(label: string, order: "in" | "pre" | "post") {
  return function run(input: TraverseInput): ExecutionTrace<BSTState> {
    const { nodesById, rootId } = input;
    const steps: ExecutionStep<BSTState>[] = [];
    const visited: number[] = [];

    steps.push(step(nodesById, rootId, "start", `Starting ${label.toLowerCase()}.`, rootId !== null ? [rootId] : [], "active"));

    function visit(id: number | null) {
      if (id === null) return;
      const node = nodesById[id];
      if (order === "pre") {
        visited.push(node.value);
        steps.push(step(nodesById, rootId, "visit", `Visiting node ${node.value}.`, [id], "active"));
      }
      visit(node.left);
      if (order === "in") {
        visited.push(node.value);
        steps.push(step(nodesById, rootId, "visit", `Visiting node ${node.value}.`, [id], "active"));
      }
      visit(node.right);
      if (order === "post") {
        visited.push(node.value);
        steps.push(step(nodesById, rootId, "visit", `Visiting node ${node.value}.`, [id], "active"));
      }
    }

    visit(rootId);
    steps.push(step(nodesById, rootId, "done", `${label}: [${visited.join(", ")}].`, [], "none", true));
    return { operationLabel: label, steps };
  };
}

export const runInorder = makeTraversal("Inorder Traversal", "in");
export const runPreorder = makeTraversal("Preorder Traversal", "pre");
export const runPostorder = makeTraversal("Postorder Traversal", "post");
