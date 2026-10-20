import type { ExecutionStep, ExecutionTrace, OperationDef } from "@/lib/engine/types";
import type { SortLL012State, SortLL012Input } from "./types";
import type { LinkedListNode } from "@/lib/topics/linked-list/types";

function step(
  originalNodes: LinkedListNode[],
  currentIndex: number | null,
  zeros: LinkedListNode[],
  ones: LinkedListNode[],
  twos: LinkedListNode[],
  resultNodes: LinkedListNode[] | null,
  tag: string,
  explanation: string,
  isFinal = false
): ExecutionStep<SortLL012State> {
  return {
    state: { originalNodes: [...originalNodes], currentIndex, zeros: [...zeros], ones: [...ones], twos: [...twos], resultNodes: resultNodes ? [...resultNodes] : null },
    tag,
    explanation,
    isFinal,
  };
}

export function runSortLL012(input: SortLL012Input): ExecutionTrace<SortLL012State> {
  const nodes = [...input.nodes];
  const steps: ExecutionStep<SortLL012State>[] = [];

  const bad = nodes.find((n) => n.value !== 0 && n.value !== 1 && n.value !== 2);
  if (bad) {
    steps.push(step(nodes, null, [], [], [], null, "error", `Every node must hold 0, 1, or 2 — found ${bad.value}.`, true));
    return { operationLabel: "Sort", steps };
  }

  steps.push(step(nodes, null, [], [], [], null, "start", "Traversing the list once, routing each node into a 0-bucket, 1-bucket, or 2-bucket based on its value."));

  const zeros: LinkedListNode[] = [];
  const ones: LinkedListNode[] = [];
  const twos: LinkedListNode[] = [];
  for (let i = 0; i < nodes.length; i++) {
    const node = nodes[i];
    if (node.value === 0) zeros.push(node);
    else if (node.value === 1) ones.push(node);
    else twos.push(node);
    steps.push(step(nodes, i, zeros, ones, twos, null, "assign", `Node ${i} holds ${node.value} — append it to the ${node.value}-bucket.`));
  }

  const result = [...zeros, ...ones, ...twos];
  steps.push(step(nodes, null, zeros, ones, twos, result, "merge", `Concatenate the buckets in order: all 0s, then all 1s, then all 2s. List is now [${result.map((n) => n.value).join(" → ")}].`, true));

  return { operationLabel: "Sort", steps };
}

export const sortLL012Operation: OperationDef<SortLL012Input, SortLL012State> = {
  id: "sort",
  label: "Sort",
  description: "Partition a linked list holding only 0s, 1s, and 2s in a single pass — the Dutch National Flag idea, adapted to a list: route each node into one of three buckets, then concatenate.",
  run: runSortLL012,
  complexity: { time: { single: "O(n)" }, space: "O(1) extra — only pointers are rewired, no new nodes allocated" },
  sourceByLanguage: {
    cpp: {
      code: `Node* sortList012(Node* head) {
    Node zeroDummy, oneDummy, twoDummy;
    Node *zero = &zeroDummy, *one = &oneDummy, *two = &twoDummy;
    for (Node* cur = head; cur != nullptr; cur = cur->next) {
        if (cur->value == 0) { zero->next = cur; zero = cur; }
        else if (cur->value == 1) { one->next = cur; one = cur; }
        else { two->next = cur; two = cur; }
    }
    two->next = nullptr;
    one->next = twoDummy.next;
    zero->next = oneDummy.next;
    return zeroDummy.next;
}`,
      lineMap: { start: 4, assign: 5, merge: 10 },
    },
    python: {
      code: `def sort_list_012(head):
    zero = one = two = []
    for node in iterate(head):
        if node.value == 0:
            zero.append(node)
        elif node.value == 1:
            one.append(node)
        else:
            two.append(node)
    return relink(zero + one + two)`,
      lineMap: { start: 3, assign: 4, merge: 10 },
    },
    java: {
      code: `Node sortList012(Node head) {
    Node zeroDummy = new Node(-1), oneDummy = new Node(-1), twoDummy = new Node(-1);
    Node zero = zeroDummy, one = oneDummy, two = twoDummy;
    for (Node cur = head; cur != null; cur = cur.next) {
        if (cur.value == 0) { zero.next = cur; zero = cur; }
        else if (cur.value == 1) { one.next = cur; one = cur; }
        else { two.next = cur; two = cur; }
    }
    two.next = null;
    one.next = twoDummy.next;
    zero.next = oneDummy.next;
    return zeroDummy.next;
}`,
      lineMap: { start: 4, assign: 5, merge: 10 },
    },
    c: {
      code: `Node* sortList012(Node* head) {
    Node *zeroHead = NULL, *zeroTail = NULL;
    Node *oneHead = NULL, *oneTail = NULL;
    Node *twoHead = NULL, *twoTail = NULL;
    for (Node* cur = head; cur != NULL; cur = cur->next) {
        if (cur->value == 0) appendNode(&zeroHead, &zeroTail, cur);
        else if (cur->value == 1) appendNode(&oneHead, &oneTail, cur);
        else appendNode(&twoHead, &twoTail, cur);
    }
    return concatThree(zeroHead, zeroTail, oneHead, oneTail, twoHead, twoTail);
}`,
      lineMap: { start: 5, assign: 6, merge: 10 },
    },
  },
};
