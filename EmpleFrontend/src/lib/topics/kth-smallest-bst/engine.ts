import type { ExecutionStep, ExecutionTrace, OperationDef } from "@/lib/engine/types";
import type { KthSmallestState, KthSmallestInput } from "./types";
import { cloneNodes, makeStep } from "../tree-shared";

function step(
  nodesById: KthSmallestInput["nodesById"],
  rootId: number | null,
  highlightIds: number[],
  visitedCount: number,
  resultValue: number | null,
  tag: string,
  explanation: string,
  isFinal = false
): ExecutionStep<KthSmallestState> {
  return makeStep({ nodesById: cloneNodes(nodesById), rootId, highlightIds, visitedCount, resultValue }, tag, explanation, isFinal);
}

function countNodes(nodesById: KthSmallestInput["nodesById"], id: number | null): number {
  if (id === null) return 0;
  const n = nodesById[id];
  return 1 + countNodes(nodesById, n.left) + countNodes(nodesById, n.right);
}

export function runKthSmallest(input: KthSmallestInput): ExecutionTrace<KthSmallestState> {
  const { nodesById, rootId, k } = input;
  const steps: ExecutionStep<KthSmallestState>[] = [];

  const total = countNodes(nodesById, rootId);
  if (rootId === null || k < 1 || k > total) {
    steps.push(step(nodesById, rootId, [], 0, null, "error", `k must be between 1 and ${total} (the tree has ${total} node${total === 1 ? "" : "s"}).`, true));
    return { operationLabel: "Kth Smallest", steps };
  }

  steps.push(step(nodesById, rootId, [], 0, null, "start", `Finding the ${k}${ordinalSuffix(k)} smallest value via in-order traversal — in a BST, in-order visits nodes in sorted order.`));

  let count = 0;
  let result: number | null = null;

  function visit(id: number | null) {
    if (id === null || result !== null) return;
    const node = nodesById[id];
    visit(node.left);
    if (result !== null) return;
    count++;
    if (count === k) {
      result = node.value;
      steps.push(step(nodesById, rootId, [id], count, result, "found", `Visit #${count}: node ${node.value} — this is the ${k}${ordinalSuffix(k)} smallest value.`, true));
      return;
    }
    steps.push(step(nodesById, rootId, [id], count, null, "visit", `Visit #${count}: node ${node.value} (not the ${k}${ordinalSuffix(k)} yet).`));
    visit(node.right);
  }

  visit(rootId);
  return { operationLabel: "Kth Smallest", steps };
}

function ordinalSuffix(n: number): string {
  const mod100 = n % 100;
  if (mod100 >= 11 && mod100 <= 13) return "th";
  switch (n % 10) {
    case 1:
      return "st";
    case 2:
      return "nd";
    case 3:
      return "rd";
    default:
      return "th";
  }
}

export const kthSmallestOperation: OperationDef<KthSmallestInput, KthSmallestState> = {
  id: "kth-smallest",
  label: "Find Kth Smallest",
  description: "In-order traversal visits BST nodes in ascending order — the kth node visited is the kth smallest value.",
  run: runKthSmallest,
  complexity: { time: { best: "O(k)", worst: "O(n) — k close to n, or a skewed tree" }, space: "O(h) — recursion stack" },
  sourceByLanguage: {
    cpp: {
      code: `int count = 0;
int result = -1;

void inorder(Node* node, int k) {
    if (node == nullptr || result != -1) {
        return;
    }
    inorder(node->left, k);
    if (result != -1) return;
    count++;
    if (count == k) {
        result = node->value;
        return;
    }
    inorder(node->right, k);
}`,
      lineMap: { start: 4, visit: 10, found: 12 },
    },
    python: {
      code: `count = 0
result = None

def inorder(node, k):
    global count, result
    if node is None or result is not None:
        return
    inorder(node.left, k)
    if result is not None:
        return
    count += 1
    if count == k:
        result = node.value
        return
    inorder(node.right, k)`,
      lineMap: { start: 4, visit: 11, found: 13 },
    },
    java: {
      code: `int count = 0;
int result = -1;

void inorder(Node node, int k) {
    if (node == null || result != -1) {
        return;
    }
    inorder(node.left, k);
    if (result != -1) return;
    count++;
    if (count == k) {
        result = node.value;
        return;
    }
    inorder(node.right, k);
}`,
      lineMap: { start: 4, visit: 10, found: 12 },
    },
    c: {
      code: `int count = 0;
int result = -1;

void inorder(Node* node, int k) {
    if (node == NULL || result != -1) {
        return;
    }
    inorder(node->left, k);
    if (result != -1) return;
    count++;
    if (count == k) {
        result = node->value;
        return;
    }
    inorder(node->right, k);
}`,
      lineMap: { start: 4, visit: 10, found: 12 },
    },
  },
};
