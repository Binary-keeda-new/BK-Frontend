import type { ExecutionStep, ExecutionTrace, OperationDef } from "@/lib/engine/types";
import type { LcaState, LcaInput } from "./types";
import { cloneNodes, makeStep, type TreeNode } from "../tree-shared";

function step(
  nodesById: LcaInput["nodesById"],
  rootId: number | null,
  highlightIds: number[],
  lcaId: number | null,
  tag: string,
  explanation: string,
  isFinal = false
): ExecutionStep<LcaState> {
  return makeStep({ nodesById: cloneNodes(nodesById), rootId, highlightIds, lcaId }, tag, explanation, isFinal);
}

export function runLca(input: LcaInput): ExecutionTrace<LcaState> {
  const { nodesById, rootId, v1, v2 } = input;
  const steps: ExecutionStep<LcaState>[] = [];

  if (rootId === null) {
    steps.push(step(nodesById, null, [], null, "empty", "The tree is empty.", true));
    return { operationLabel: "LCA", steps };
  }

  steps.push(step(nodesById, rootId, [rootId], null, "start", `Finding the lowest common ancestor of ${v1} and ${v2}. Start at the root.`));

  let currentId: number | null = rootId;
  while (currentId !== null) {
    const node: TreeNode = nodesById[currentId];
    if (v1 < node.value && v2 < node.value) {
      steps.push(step(nodesById, rootId, [currentId], null, "go-left", `Both ${v1} and ${v2} are less than ${node.value} — the LCA must be in the left subtree.`));
      currentId = node.left;
    } else if (v1 > node.value && v2 > node.value) {
      steps.push(step(nodesById, rootId, [currentId], null, "go-right", `Both ${v1} and ${v2} are greater than ${node.value} — the LCA must be in the right subtree.`));
      currentId = node.right;
    } else {
      steps.push(
        step(nodesById, rootId, [currentId], currentId, "found", `${v1} and ${v2} fall on different sides of ${node.value} (or ${node.value} equals one of them) — ${node.value} is the LCA.`, true)
      );
      return { operationLabel: "LCA", steps };
    }
  }

  steps.push(step(nodesById, rootId, [], null, "not-found", `${v1} and/or ${v2} is not in the tree.`, true));
  return { operationLabel: "LCA", steps };
}

export const lcaOperation: OperationDef<LcaInput, LcaState> = {
  id: "lca",
  label: "Find LCA",
  description: "Exploit the BST ordering property: descend from the root, moving left or right only while both targets agree on the same side.",
  run: runLca,
  complexity: { time: { average: "O(log n)", worst: "O(n) — a degenerate, skewed tree" }, space: "O(1) iterative" },
  sourceByLanguage: {
    cpp: {
      code: `Node* findLCA(Node* root, int v1, int v2) {
    Node* current = root;
    while (current != nullptr) {
        if (v1 < current->value && v2 < current->value) {
            current = current->left;
        } else if (v1 > current->value && v2 > current->value) {
            current = current->right;
        } else {
            return current;
        }
    }
    return nullptr;
}`,
      lineMap: { start: 2, "go-left": 5, "go-right": 7, found: 9, "not-found": 12 },
    },
    python: {
      code: `def find_lca(root, v1, v2):
    current = root
    while current is not None:
        if v1 < current.value and v2 < current.value:
            current = current.left
        elif v1 > current.value and v2 > current.value:
            current = current.right
        else:
            return current
    return None`,
      lineMap: { start: 2, "go-left": 5, "go-right": 7, found: 9, "not-found": 10 },
    },
    java: {
      code: `Node findLCA(Node root, int v1, int v2) {
    Node current = root;
    while (current != null) {
        if (v1 < current.value && v2 < current.value) {
            current = current.left;
        } else if (v1 > current.value && v2 > current.value) {
            current = current.right;
        } else {
            return current;
        }
    }
    return null;
}`,
      lineMap: { start: 2, "go-left": 5, "go-right": 7, found: 9, "not-found": 12 },
    },
    c: {
      code: `Node* findLCA(Node* root, int v1, int v2) {
    Node* current = root;
    while (current != NULL) {
        if (v1 < current->value && v2 < current->value) {
            current = current->left;
        } else if (v1 > current->value && v2 > current->value) {
            current = current->right;
        } else {
            return current;
        }
    }
    return NULL;
}`,
      lineMap: { start: 2, "go-left": 5, "go-right": 7, found: 9, "not-found": 12 },
    },
  },
};
