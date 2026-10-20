import type { ExecutionStep, ExecutionTrace, OperationDef } from "@/lib/engine/types";
import type { HeightState, HeightInput } from "./types";
import { cloneNodes, makeStep } from "../tree-shared";

function step(
  nodesById: HeightInput["nodesById"],
  rootId: number | null,
  highlightIds: number[],
  computedHeights: Record<number, number>,
  resultHeight: number | null,
  tag: string,
  explanation: string,
  isFinal = false
): ExecutionStep<HeightState> {
  return makeStep(
    { nodesById: cloneNodes(nodesById), rootId, highlightIds, computedHeights: { ...computedHeights }, resultHeight },
    tag,
    explanation,
    isFinal
  );
}

export function runHeight(input: HeightInput): ExecutionTrace<HeightState> {
  const { nodesById, rootId } = input;
  const steps: ExecutionStep<HeightState>[] = [];
  const computed: Record<number, number> = {};

  if (rootId === null) {
    steps.push(step(nodesById, null, [], computed, -1, "empty", "The tree is empty — by convention, the height of an empty tree is -1.", true));
    return { operationLabel: "Height", steps };
  }

  steps.push(step(nodesById, rootId, [], computed, null, "start", "Computing height via post-order traversal: height(node) = 1 + max(height(left), height(right)). A leaf has height 0; an empty subtree has height -1."));

  function visit(id: number | null): number {
    if (id === null) return -1;
    const node = nodesById[id];
    steps.push(step(nodesById, rootId, [id], computed, null, "visit", `Visiting node ${node.value} — first recurse into its children.`));
    const leftH = visit(node.left);
    const rightH = visit(node.right);
    const h = 1 + Math.max(leftH, rightH);
    computed[id] = h;
    steps.push(step(nodesById, rootId, [id], computed, null, "compute", `Node ${node.value}: height = 1 + max(${leftH}, ${rightH}) = ${h}.`));
    return h;
  }

  const result = visit(rootId);
  steps.push(step(nodesById, rootId, [rootId], computed, result, "done", `Tree height is ${result} (the longest path from the root down to a leaf, measured in edges).`, true));
  return { operationLabel: "Height", steps };
}

export const heightOperation: OperationDef<HeightInput, HeightState> = {
  id: "height",
  label: "Compute Height",
  description: "Recursively compute each subtree's height; the root's height is the tree's height.",
  run: runHeight,
  complexity: { time: { single: "O(n) — visits every node once" }, space: "O(h) — recursion stack, h = tree height" },
  sourceByLanguage: {
    cpp: {
      code: `struct Node {
    int value;
    Node* left;
    Node* right;
};

int height(Node* node) {
    if (node == nullptr) {
        return -1;
    }
    int leftHeight = height(node->left);
    int rightHeight = height(node->right);
    return 1 + max(leftHeight, rightHeight);
}`,
      lineMap: { start: 7, empty: 9, visit: 11, compute: 13, done: 13 },
    },
    python: {
      code: `def height(node):
    if node is None:
        return -1
    left_height = height(node.left)
    right_height = height(node.right)
    return 1 + max(left_height, right_height)`,
      lineMap: { start: 1, empty: 3, visit: 4, compute: 6, done: 6 },
    },
    java: {
      code: `int height(Node node) {
    if (node == null) {
        return -1;
    }
    int leftHeight = height(node.left);
    int rightHeight = height(node.right);
    return 1 + Math.max(leftHeight, rightHeight);
}`,
      lineMap: { start: 1, empty: 3, visit: 5, compute: 7, done: 7 },
    },
    c: {
      code: `int height(Node* node) {
    if (node == NULL) {
        return -1;
    }
    int leftHeight = height(node->left);
    int rightHeight = height(node->right);
    int bigger = (leftHeight > rightHeight) ? leftHeight : rightHeight;
    return 1 + bigger;
}`,
      lineMap: { start: 1, empty: 3, visit: 5, compute: 8, done: 8 },
    },
  },
};
