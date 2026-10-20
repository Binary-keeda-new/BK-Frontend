import type { ExecutionStep, ExecutionTrace, OperationDef } from "@/lib/engine/types";
import type { SpiralState, SpiralInput } from "./types";
import { cloneNodes, makeStep } from "../tree-shared";

function step(
  input: SpiralInput,
  highlightIds: number[],
  output: number[],
  stack1: number[],
  stack2: number[],
  tag: string,
  explanation: string,
  isFinal = false
): ExecutionStep<SpiralState> {
  return makeStep(
    { nodesById: cloneNodes(input.nodesById), rootId: input.rootId, highlightIds, output: [...output], stack1: [...stack1], stack2: [...stack2] },
    tag,
    explanation,
    isFinal
  );
}

export function runSpiral(input: SpiralInput): ExecutionTrace<SpiralState> {
  const { nodesById, rootId } = input;
  const steps: ExecutionStep<SpiralState>[] = [];

  if (rootId === null) {
    steps.push(step(input, [], [], [], [], "empty", "The tree is empty.", true));
    return { operationLabel: "Spiral Level Order", steps };
  }

  const output: number[] = [];
  let stack1: number[] = [rootId];
  let stack2: number[] = [];

  steps.push(step(input, [], output, stack1, stack2, "start", "Two stacks alternate levels: stack 1 outputs one level, pushing children into stack 2; then stack 2 outputs the next level, pushing children back into stack 1 — the push order on each side is what reverses direction each level."));

  while (stack1.length > 0 || stack2.length > 0) {
    while (stack1.length > 0) {
      const id = stack1.pop()!;
      const node = nodesById[id];
      output.push(node.value);
      steps.push(step(input, [id], output, stack1, stack2, "pop-s1", `Pop ${node.value} from stack 1 — output it.`));
      if (node.left !== null) {
        stack2.push(node.left);
        steps.push(step(input, [node.left], output, stack1, stack2, "push-s2", `Push left child ${nodesById[node.left].value} onto stack 2.`));
      }
      if (node.right !== null) {
        stack2.push(node.right);
        steps.push(step(input, [node.right], output, stack1, stack2, "push-s2", `Push right child ${nodesById[node.right].value} onto stack 2.`));
      }
    }
    while (stack2.length > 0) {
      const id = stack2.pop()!;
      const node = nodesById[id];
      output.push(node.value);
      steps.push(step(input, [id], output, stack1, stack2, "pop-s2", `Pop ${node.value} from stack 2 — output it.`));
      if (node.right !== null) {
        stack1.push(node.right);
        steps.push(step(input, [node.right], output, stack1, stack2, "push-s1", `Push right child ${nodesById[node.right].value} onto stack 1.`));
      }
      if (node.left !== null) {
        stack1.push(node.left);
        steps.push(step(input, [node.left], output, stack1, stack2, "push-s1", `Push left child ${nodesById[node.left].value} onto stack 1.`));
      }
    }
  }

  steps.push(step(input, [], output, [], [], "done", `Spiral order: [${output.join(", ")}].`, true));
  return { operationLabel: "Spiral Level Order", steps };
}

export const spiralOperation: OperationDef<SpiralInput, SpiralState> = {
  id: "spiral",
  label: "Spiral Traversal",
  description: "Level-order traversal that alternates direction each level, using two stacks instead of one queue.",
  run: runSpiral,
  complexity: { time: { single: "O(n)" }, space: "O(n) for the two stacks in the worst case (a wide level)" },
  sourceByLanguage: {
    cpp: {
      code: `void spiralOrder(Node* root) {
    if (root == nullptr) return;
    stack<Node*> s1, s2;
    s1.push(root);
    while (!s1.empty() || !s2.empty()) {
        while (!s1.empty()) {
            Node* node = s1.top(); s1.pop();
            cout << node->value << " ";
            if (node->left) s2.push(node->left);
            if (node->right) s2.push(node->right);
        }
        while (!s2.empty()) {
            Node* node = s2.top(); s2.pop();
            cout << node->value << " ";
            if (node->right) s1.push(node->right);
            if (node->left) s1.push(node->left);
        }
    }
}`,
      lineMap: { start: 1, "pop-s1": 8, "push-s2": 10, "pop-s2": 14, "push-s1": 16, done: 1 },
    },
    python: {
      code: `def spiral_order(root):
    if root is None:
        return []
    output = []
    s1, s2 = [root], []
    while s1 or s2:
        while s1:
            node = s1.pop()
            output.append(node.value)
            if node.left:
                s2.append(node.left)
            if node.right:
                s2.append(node.right)
        while s2:
            node = s2.pop()
            output.append(node.value)
            if node.right:
                s1.append(node.right)
            if node.left:
                s1.append(node.left)
    return output`,
      lineMap: { start: 1, "pop-s1": 9, "push-s2": 11, "pop-s2": 16, "push-s1": 18, done: 21 },
    },
    java: {
      code: `void spiralOrder(Node root) {
    if (root == null) return;
    Deque<Node> s1 = new ArrayDeque<>(), s2 = new ArrayDeque<>();
    s1.push(root);
    while (!s1.isEmpty() || !s2.isEmpty()) {
        while (!s1.isEmpty()) {
            Node node = s1.pop();
            System.out.print(node.value + " ");
            if (node.left != null) s2.push(node.left);
            if (node.right != null) s2.push(node.right);
        }
        while (!s2.isEmpty()) {
            Node node = s2.pop();
            System.out.print(node.value + " ");
            if (node.right != null) s1.push(node.right);
            if (node.left != null) s1.push(node.left);
        }
    }
}`,
      lineMap: { start: 1, "pop-s1": 7, "push-s2": 9, "pop-s2": 13, "push-s1": 15, done: 1 },
    },
    c: {
      code: `void spiralOrder(Node* root) {
    if (root == NULL) return;
    Node* s1[100]; int top1 = -1;
    Node* s2[100]; int top2 = -1;
    s1[++top1] = root;
    while (top1 >= 0 || top2 >= 0) {
        while (top1 >= 0) {
            Node* node = s1[top1--];
            printf("%d ", node->value);
            if (node->left) s2[++top2] = node->left;
            if (node->right) s2[++top2] = node->right;
        }
        while (top2 >= 0) {
            Node* node = s2[top2--];
            printf("%d ", node->value);
            if (node->right) s1[++top1] = node->right;
            if (node->left) s1[++top1] = node->left;
        }
    }
}`,
      lineMap: { start: 1, "pop-s1": 9, "push-s2": 11, "pop-s2": 15, "push-s1": 17, done: 1 },
    },
  },
};
