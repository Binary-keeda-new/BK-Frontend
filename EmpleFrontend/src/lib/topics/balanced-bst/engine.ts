import type { ExecutionStep, ExecutionTrace, OperationDef } from "@/lib/engine/types";
import type { BalancedState, CheckBalancedInput, BuildBalancedInput } from "./types";
import { cloneNodes, makeStep, type NodesById } from "../tree-shared";

function step(
  nodesById: NodesById | null,
  rootId: number | null,
  highlightIds: number[],
  balanceFactors: Record<number, number>,
  isBalanced: boolean | null,
  tag: string,
  explanation: string,
  isFinal = false
): ExecutionStep<BalancedState> {
  return makeStep(
    { nodesById: nodesById ? cloneNodes(nodesById) : null, rootId, highlightIds, balanceFactors: { ...balanceFactors }, isBalanced },
    tag,
    explanation,
    isFinal
  );
}

export function runCheckBalanced(input: CheckBalancedInput): ExecutionTrace<BalancedState> {
  const { nodesById, rootId } = input;
  const steps: ExecutionStep<BalancedState>[] = [];
  const factors: Record<number, number> = {};

  if (rootId === null) {
    steps.push(step(nodesById, null, [], factors, true, "empty", "An empty tree is trivially balanced.", true));
    return { operationLabel: "Check Balanced", steps };
  }

  steps.push(step(nodesById, rootId, [], factors, null, "start", "Post-order pass: for every node, check |height(left) - height(right)| ≤ 1."));

  let balanced = true;

  function visit(id: number | null): number {
    if (id === null) return -1;
    if (!balanced) return -2;
    const node = nodesById[id];
    const lh = visit(node.left);
    if (!balanced) return -2;
    const rh = visit(node.right);
    if (!balanced) return -2;
    const diff = Math.abs(lh - rh);
    factors[id] = diff;
    if (diff > 1) {
      balanced = false;
      steps.push(step(nodesById, rootId, [id], factors, null, "violation", `Node ${node.value}: |height(left)=${lh} - height(right)=${rh}| = ${diff} > 1 — not balanced. Stopping early.`));
      return -2;
    }
    steps.push(step(nodesById, rootId, [id], factors, null, "check", `Node ${node.value}: |${lh} - ${rh}| = ${diff} ≤ 1 — OK so far.`));
    return 1 + Math.max(lh, rh);
  }

  visit(rootId);
  steps.push(
    step(
      nodesById,
      rootId,
      [],
      factors,
      balanced,
      "done",
      balanced ? "Every node satisfies the balance condition — the tree IS height-balanced." : "A violation was found — the tree is NOT height-balanced.",
      true
    )
  );
  return { operationLabel: "Check Balanced", steps };
}

export function runBuildBalanced(input: BuildBalancedInput): ExecutionTrace<BalancedState> {
  const steps: ExecutionStep<BalancedState>[] = [];
  const sorted = [...input.array].sort((a, b) => a - b);

  if (sorted.length === 0) {
    steps.push(step(null, null, [], {}, null, "empty", "The array is empty — nothing to build.", true));
    return { operationLabel: "Build Balanced", steps };
  }

  const nodesById: NodesById = {};
  let nextId = 1;
  const order: { id: number; lo: number; hi: number; mid: number }[] = [];

  function build(lo: number, hi: number): number | null {
    if (lo > hi) return null;
    const mid = Math.floor((lo + hi) / 2);
    const id = nextId++;
    const leftId = build(lo, mid - 1);
    const rightId = build(mid + 1, hi);
    nodesById[id] = { id, value: sorted[mid], left: leftId, right: rightId };
    order.push({ id, lo, hi, mid });
    return id;
  }
  const rootId = build(0, sorted.length - 1);

  steps.push(step(null, null, [], {}, null, "start", `Sorted input: [${sorted.join(", ")}]. Recursively pick each range's middle element as that subtree's root — this minimizes height by construction.`));

  for (const o of order) {
    steps.push(step(nodesById, rootId, [o.id], {}, null, "place", `Range [${o.lo}, ${o.hi}]: middle index ${o.mid} → value ${sorted[o.mid]}.`));
  }

  steps.push(step(nodesById, rootId, [], {}, true, "done", "Balanced BST built — every subtree's size differs by at most one node between its two halves.", true));
  return { operationLabel: "Build Balanced", steps };
}

export const checkBalancedOperation: OperationDef<CheckBalancedInput, BalancedState> = {
  id: "check-balanced",
  label: "Check Balanced",
  description: "Post-order pass checking, at every node, whether its left and right subtree heights differ by more than 1.",
  run: runCheckBalanced,
  complexity: { time: { single: "O(n)" }, space: "O(h) recursion stack" },
  sourceByLanguage: {
    cpp: {
      code: `bool balanced = true;

int checkHeight(Node* node) {
    if (node == nullptr || !balanced) {
        return -1;
    }
    int leftHeight = checkHeight(node->left);
    int rightHeight = checkHeight(node->right);
    if (abs(leftHeight - rightHeight) > 1) {
        balanced = false;
    }
    return 1 + max(leftHeight, rightHeight);
}`,
      lineMap: { start: 3, check: 9, violation: 10, done: 12 },
    },
    python: {
      code: `balanced = True

def check_height(node):
    global balanced
    if node is None or not balanced:
        return -1
    left_height = check_height(node.left)
    right_height = check_height(node.right)
    if abs(left_height - right_height) > 1:
        balanced = False
    return 1 + max(left_height, right_height)`,
      lineMap: { start: 3, check: 9, violation: 10, done: 11 },
    },
    java: {
      code: `boolean balanced = true;

int checkHeight(Node node) {
    if (node == null || !balanced) {
        return -1;
    }
    int leftHeight = checkHeight(node.left);
    int rightHeight = checkHeight(node.right);
    if (Math.abs(leftHeight - rightHeight) > 1) {
        balanced = false;
    }
    return 1 + Math.max(leftHeight, rightHeight);
}`,
      lineMap: { start: 3, check: 9, violation: 10, done: 12 },
    },
    c: {
      code: `int balanced = 1;

int checkHeight(Node* node) {
    if (node == NULL || !balanced) {
        return -1;
    }
    int leftHeight = checkHeight(node->left);
    int rightHeight = checkHeight(node->right);
    int diff = leftHeight - rightHeight;
    if (diff < 0) diff = -diff;
    if (diff > 1) {
        balanced = 0;
    }
    int bigger = (leftHeight > rightHeight) ? leftHeight : rightHeight;
    return 1 + bigger;
}`,
      lineMap: { start: 3, check: 11, violation: 12, done: 15 },
    },
  },
};

export const buildBalancedOperation: OperationDef<BuildBalancedInput, BalancedState> = {
  id: "build-balanced",
  label: "Build Balanced",
  description: "Given a sorted array, recursively pick the middle element of each range as that subtree's root.",
  run: runBuildBalanced,
  complexity: { time: { single: "O(n)" }, space: "O(n) for the tree, O(log n) recursion stack" },
  sourceByLanguage: {
    cpp: {
      code: `Node* buildBalanced(vector<int>& sorted, int lo, int hi) {
    if (lo > hi) {
        return nullptr;
    }
    int mid = (lo + hi) / 2;
    Node* node = new Node{sorted[mid], nullptr, nullptr};
    node->left = buildBalanced(sorted, lo, mid - 1);
    node->right = buildBalanced(sorted, mid + 1, hi);
    return node;
}`,
      lineMap: { start: 1, place: 6, done: 9 },
    },
    python: {
      code: `def build_balanced(sorted_vals, lo, hi):
    if lo > hi:
        return None
    mid = (lo + hi) // 2
    node = Node(sorted_vals[mid])
    node.left = build_balanced(sorted_vals, lo, mid - 1)
    node.right = build_balanced(sorted_vals, mid + 1, hi)
    return node`,
      lineMap: { start: 1, place: 5, done: 8 },
    },
    java: {
      code: `Node buildBalanced(int[] sorted, int lo, int hi) {
    if (lo > hi) {
        return null;
    }
    int mid = (lo + hi) / 2;
    Node node = new Node(sorted[mid]);
    node.left = buildBalanced(sorted, lo, mid - 1);
    node.right = buildBalanced(sorted, mid + 1, hi);
    return node;
}`,
      lineMap: { start: 1, place: 6, done: 9 },
    },
    c: {
      code: `Node* buildBalanced(int* sorted, int lo, int hi) {
    if (lo > hi) {
        return NULL;
    }
    int mid = (lo + hi) / 2;
    Node* node = (Node*)malloc(sizeof(Node));
    node->value = sorted[mid];
    node->left = buildBalanced(sorted, lo, mid - 1);
    node->right = buildBalanced(sorted, mid + 1, hi);
    return node;
}`,
      lineMap: { start: 1, place: 7, done: 10 },
    },
  },
};
