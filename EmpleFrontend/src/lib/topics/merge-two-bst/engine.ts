import type { ExecutionStep, ExecutionTrace, OperationDef } from "@/lib/engine/types";
import type { MergeBstState, MergeBstInput } from "./types";
import { cloneNodes, makeStep } from "../tree-shared";

function step(
  input: MergeBstInput,
  arrayA: number[],
  arrayB: number[],
  merged: number[],
  highlightA: number[],
  highlightB: number[],
  tag: string,
  explanation: string,
  isFinal = false
): ExecutionStep<MergeBstState> {
  return makeStep(
    {
      nodesByIdA: cloneNodes(input.nodesByIdA),
      rootIdA: input.rootIdA,
      nodesByIdB: cloneNodes(input.nodesByIdB),
      rootIdB: input.rootIdB,
      arrayA: [...arrayA],
      arrayB: [...arrayB],
      merged: [...merged],
      highlightA,
      highlightB,
    },
    tag,
    explanation,
    isFinal
  );
}

export function runMergeTwoBst(input: MergeBstInput): ExecutionTrace<MergeBstState> {
  const steps: ExecutionStep<MergeBstState>[] = [];
  const arrayA: number[] = [];
  const arrayB: number[] = [];
  const merged: number[] = [];

  steps.push(step(input, arrayA, arrayB, merged, [], [], "start", "Step 1: in-order traverse tree A — a BST's in-order traversal visits values in sorted order."));

  function inorderA(id: number | null) {
    if (id === null) return;
    const node = input.nodesByIdA[id];
    inorderA(node.left);
    arrayA.push(node.value);
    steps.push(step(input, arrayA, arrayB, merged, [id], [], "collect-a", `Collected ${node.value} from tree A. Sorted so far: [${arrayA.join(", ")}].`));
    inorderA(node.right);
  }
  inorderA(input.rootIdA);

  steps.push(step(input, arrayA, arrayB, merged, [], [], "switch-b", "Step 2: in-order traverse tree B the same way."));

  function inorderB(id: number | null) {
    if (id === null) return;
    const node = input.nodesByIdB[id];
    inorderB(node.left);
    arrayB.push(node.value);
    steps.push(step(input, arrayA, arrayB, merged, [], [id], "collect-b", `Collected ${node.value} from tree B. Sorted so far: [${arrayB.join(", ")}].`));
    inorderB(node.right);
  }
  inorderB(input.rootIdB);

  steps.push(step(input, arrayA, arrayB, merged, [], [], "switch-merge", "Step 3: merge the two sorted arrays with a two-pointer scan — the same technique Merge Sort uses to combine two sorted halves."));

  let i = 0;
  let j = 0;
  while (i < arrayA.length && j < arrayB.length) {
    if (arrayA[i] <= arrayB[j]) {
      merged.push(arrayA[i]);
      steps.push(step(input, arrayA, arrayB, merged, [], [], "merge-pick", `${arrayA[i]} (A[${i}]) ≤ ${arrayB[j]} (B[${j}]) — take from A.`));
      i++;
    } else {
      merged.push(arrayB[j]);
      steps.push(step(input, arrayA, arrayB, merged, [], [], "merge-pick", `${arrayB[j]} (B[${j}]) < ${arrayA[i]} (A[${i}]) — take from B.`));
      j++;
    }
  }
  while (i < arrayA.length) {
    merged.push(arrayA[i]);
    steps.push(step(input, arrayA, arrayB, merged, [], [], "merge-drain", `A exhausted the other side — append remaining ${arrayA[i]} from A.`));
    i++;
  }
  while (j < arrayB.length) {
    merged.push(arrayB[j]);
    steps.push(step(input, arrayA, arrayB, merged, [], [], "merge-drain", `B exhausted the other side — append remaining ${arrayB[j]} from B.`));
    j++;
  }

  steps.push(step(input, arrayA, arrayB, merged, [], [], "done", `Merged sorted sequence: [${merged.join(", ")}].`, true));
  return { operationLabel: "Merge Two BSTs", steps };
}

export const mergeTwoBstOperation: OperationDef<MergeBstInput, MergeBstState> = {
  id: "merge",
  label: "Merge Two BSTs",
  description: "In-order traverse both BSTs into sorted arrays, then merge those two sorted arrays into one combined sorted sequence.",
  run: runMergeTwoBst,
  complexity: { time: { single: "O(m + n) — traverse both trees once, merge once" }, space: "O(m + n) for the two arrays" },
  sourceByLanguage: {
    cpp: {
      code: `void inorder(Node* node, vector<int>& out) {
    if (node == nullptr) return;
    inorder(node->left, out);
    out.push_back(node->value);
    inorder(node->right, out);
}

vector<int> mergeTwoBSTs(Node* rootA, Node* rootB) {
    vector<int> a, b, merged;
    inorder(rootA, a);
    inorder(rootB, b);
    int i = 0, j = 0;
    while (i < (int)a.size() && j < (int)b.size()) {
        if (a[i] <= b[j]) merged.push_back(a[i++]);
        else merged.push_back(b[j++]);
    }
    while (i < (int)a.size()) merged.push_back(a[i++]);
    while (j < (int)b.size()) merged.push_back(b[j++]);
    return merged;
}`,
      lineMap: { "collect-a": 4, "collect-b": 4, "merge-pick": 15, "merge-drain": 17, done: 19 },
    },
    python: {
      code: `def inorder(node, out):
    if node is None:
        return
    inorder(node.left, out)
    out.append(node.value)
    inorder(node.right, out)

def merge_two_bsts(root_a, root_b):
    a, b, merged = [], [], []
    inorder(root_a, a)
    inorder(root_b, b)
    i = j = 0
    while i < len(a) and j < len(b):
        if a[i] <= b[j]:
            merged.append(a[i]); i += 1
        else:
            merged.append(b[j]); j += 1
    merged.extend(a[i:])
    merged.extend(b[j:])
    return merged`,
      lineMap: { "collect-a": 5, "collect-b": 5, "merge-pick": 15, "merge-drain": 19, done: 20 },
    },
    java: {
      code: `void inorder(Node node, List<Integer> out) {
    if (node == null) return;
    inorder(node.left, out);
    out.add(node.value);
    inorder(node.right, out);
}

List<Integer> mergeTwoBSTs(Node rootA, Node rootB) {
    List<Integer> a = new ArrayList<>(), b = new ArrayList<>(), merged = new ArrayList<>();
    inorder(rootA, a);
    inorder(rootB, b);
    int i = 0, j = 0;
    while (i < a.size() && j < b.size()) {
        if (a.get(i) <= b.get(j)) merged.add(a.get(i++));
        else merged.add(b.get(j++));
    }
    while (i < a.size()) merged.add(a.get(i++));
    while (j < b.size()) merged.add(b.get(j++));
    return merged;
}`,
      lineMap: { "collect-a": 4, "collect-b": 4, "merge-pick": 15, "merge-drain": 17, done: 19 },
    },
    c: {
      code: `void inorder(Node* node, int* out, int* count) {
    if (node == NULL) return;
    inorder(node->left, out, count);
    out[(*count)++] = node->value;
    inorder(node->right, out, count);
}

int mergeTwoBSTs(Node* rootA, Node* rootB, int* merged) {
    int a[100], b[100], countA = 0, countB = 0;
    inorder(rootA, a, &countA);
    inorder(rootB, b, &countB);
    int i = 0, j = 0, k = 0;
    while (i < countA && j < countB) {
        if (a[i] <= b[j]) merged[k++] = a[i++];
        else merged[k++] = b[j++];
    }
    while (i < countA) merged[k++] = a[i++];
    while (j < countB) merged[k++] = b[j++];
    return k;
}`,
      lineMap: { "collect-a": 4, "collect-b": 4, "merge-pick": 15, "merge-drain": 17, done: 19 },
    },
  },
};
