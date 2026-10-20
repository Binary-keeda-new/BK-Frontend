import type { ExecutionStep, ExecutionTrace, OperationDef } from "@/lib/engine/types";
import type { DiameterState, DiameterInput } from "./types";
import { cloneNodes, makeStep } from "../tree-shared";

function step(
  nodesById: DiameterInput["nodesById"],
  rootId: number | null,
  highlightIds: number[],
  computedHeights: Record<number, number>,
  bestDiameter: number,
  bestNodeId: number | null,
  tag: string,
  explanation: string,
  isFinal = false
): ExecutionStep<DiameterState> {
  return makeStep(
    { nodesById: cloneNodes(nodesById), rootId, highlightIds, computedHeights: { ...computedHeights }, bestDiameter, bestNodeId },
    tag,
    explanation,
    isFinal
  );
}

export function runDiameter(input: DiameterInput): ExecutionTrace<DiameterState> {
  const { nodesById, rootId } = input;
  const steps: ExecutionStep<DiameterState>[] = [];
  const computed: Record<number, number> = {};
  let best = 0;
  let bestId: number | null = null;

  if (rootId === null) {
    steps.push(step(nodesById, null, [], computed, 0, null, "empty", "The tree is empty — diameter is 0.", true));
    return { operationLabel: "Diameter", steps };
  }

  steps.push(
    step(nodesById, rootId, [], computed, best, bestId, "start", "Single post-order pass: at every node, the diameter 'through' it is height(left) + height(right) + 2 edges. Track the maximum seen.")
  );

  function visit(id: number | null): number {
    if (id === null) return -1;
    const node = nodesById[id];
    const leftH = visit(node.left);
    const rightH = visit(node.right);
    const h = 1 + Math.max(leftH, rightH);
    computed[id] = h;
    const through = leftH + rightH + 2;
    steps.push(
      step(nodesById, rootId, [id], computed, best, bestId, "compute", `Node ${node.value}: height = ${h}, diameter through this node = ${leftH} + ${rightH} + 2 = ${through}.`)
    );
    if (through > best) {
      best = through;
      bestId = id;
      steps.push(step(nodesById, rootId, [id], computed, best, bestId, "update-best", `New best diameter: ${best}, through node ${node.value}.`));
    }
    return h;
  }

  visit(rootId);
  steps.push(
    step(nodesById, rootId, bestId !== null ? [bestId] : [], computed, best, bestId, "done", `Diameter is ${best} edges (the longest path between any two nodes), found through node ${bestId !== null ? nodesById[bestId].value : "-"}.`, true)
  );
  return { operationLabel: "Diameter", steps };
}

export const diameterOperation: OperationDef<DiameterInput, DiameterState> = {
  id: "diameter",
  label: "Compute Diameter",
  description: "Single post-order pass computing each node's height while tracking the longest path found through any node.",
  run: runDiameter,
  complexity: { time: { single: "O(n) — a single post-order pass, each node visited once" }, space: "O(h) — recursion stack" },
  sourceByLanguage: {
    cpp: {
      code: `int bestDiameter = 0;

int height(Node* node) {
    if (node == nullptr) {
        return -1;
    }
    int leftHeight = height(node->left);
    int rightHeight = height(node->right);
    int through = leftHeight + rightHeight + 2;
    if (through > bestDiameter) {
        bestDiameter = through;
    }
    return 1 + max(leftHeight, rightHeight);
}`,
      lineMap: { start: 3, compute: 9, "update-best": 11, done: 13 },
    },
    python: {
      code: `best_diameter = 0

def height(node):
    global best_diameter
    if node is None:
        return -1
    left_height = height(node.left)
    right_height = height(node.right)
    through = left_height + right_height + 2
    if through > best_diameter:
        best_diameter = through
    return 1 + max(left_height, right_height)`,
      lineMap: { start: 3, compute: 9, "update-best": 11, done: 12 },
    },
    java: {
      code: `int bestDiameter = 0;

int height(Node node) {
    if (node == null) {
        return -1;
    }
    int leftHeight = height(node.left);
    int rightHeight = height(node.right);
    int through = leftHeight + rightHeight + 2;
    if (through > bestDiameter) {
        bestDiameter = through;
    }
    return 1 + Math.max(leftHeight, rightHeight);
}`,
      lineMap: { start: 3, compute: 9, "update-best": 11, done: 13 },
    },
    c: {
      code: `int bestDiameter = 0;

int height(Node* node) {
    if (node == NULL) {
        return -1;
    }
    int leftHeight = height(node->left);
    int rightHeight = height(node->right);
    int through = leftHeight + rightHeight + 2;
    if (through > bestDiameter) {
        bestDiameter = through;
    }
    int bigger = (leftHeight > rightHeight) ? leftHeight : rightHeight;
    return 1 + bigger;
}`,
      lineMap: { start: 3, compute: 9, "update-best": 11, done: 14 },
    },
  },
};
