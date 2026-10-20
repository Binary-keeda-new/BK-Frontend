import type { ExecutionStep, ExecutionTrace, OperationDef } from "@/lib/engine/types";
import type { LoopState, LoopInput } from "./types";
import type { LinkedListNode } from "@/lib/topics/linked-list/types";

function step(
  nodes: LinkedListNode[],
  loopToIndex: number | null,
  slowIndex: number | null,
  fastIndex: number | null,
  loopStartIndex: number | null,
  tag: string,
  explanation: string,
  isFinal = false
): ExecutionStep<LoopState> {
  return { state: { nodes: [...nodes], loopToIndex, slowIndex, fastIndex, loopStartIndex }, tag, explanation, isFinal };
}

export function runDetectRemoveLoop(input: LoopInput): ExecutionTrace<LoopState> {
  const nodes = [...input.nodes];
  let loopToIndex = input.loopToIndex;
  const steps: ExecutionStep<LoopState>[] = [];
  const n = nodes.length;

  if (n === 0) {
    steps.push(step(nodes, loopToIndex, null, null, null, "error", "The list is empty.", true));
    return { operationLabel: "Detect & Remove Loop", steps };
  }

  const next = (i: number): number | null => (i === n - 1 ? loopToIndex : i + 1);

  steps.push(step(nodes, loopToIndex, 0, 0, null, "start", "Phase 1 — Floyd's Tortoise and Hare: slow moves 1 step, fast moves 2 steps. If they ever meet, there's a loop."));

  let slow = 0;
  let fast = 0;
  let meet: number | null = null;
  while (true) {
    const nextSlow = next(slow);
    if (nextSlow === null) {
      steps.push(step(nodes, loopToIndex, slow, fast, null, "no-loop", "The slow pointer reached the end (null) — there's no loop.", true));
      return { operationLabel: "Detect & Remove Loop", steps };
    }
    slow = nextSlow;

    const f1 = next(fast);
    if (f1 === null) {
      steps.push(step(nodes, loopToIndex, slow, fast, null, "no-loop", "The fast pointer reached the end (null) — there's no loop.", true));
      return { operationLabel: "Detect & Remove Loop", steps };
    }
    const f2 = next(f1);
    if (f2 === null) {
      steps.push(step(nodes, loopToIndex, slow, f1, null, "no-loop", "The fast pointer reached the end (null) — there's no loop.", true));
      return { operationLabel: "Detect & Remove Loop", steps };
    }
    fast = f2;

    if (slow === fast) {
      meet = slow;
      steps.push(step(nodes, loopToIndex, slow, fast, null, "meet", `slow and fast both reached node ${slow} (value ${nodes[slow].value}) — a loop exists!`));
      break;
    }
    steps.push(step(nodes, loopToIndex, slow, fast, null, "move-pointers", `slow → node ${slow} (${nodes[slow].value}), fast → node ${fast} (${nodes[fast].value}). Not equal yet — keep going.`));
  }

  steps.push(step(nodes, loopToIndex, 0, meet, null, "reset-slow", "Phase 2 — reset one pointer to the head. Move both pointers one step at a time; where they meet is the start of the loop (a provable property of this algorithm)."));

  let p1 = 0;
  let p2 = meet as number;
  while (p1 !== p2) {
    p1 = next(p1) as number;
    p2 = next(p2) as number;
    steps.push(step(nodes, loopToIndex, p1, p2, null, "find-start", `Advancing both: now at node ${p1} (${nodes[p1].value}) and node ${p2} (${nodes[p2].value}).`));
  }
  const loopStart = p1;
  steps.push(step(nodes, loopToIndex, loopStart, loopStart, loopStart, "found-start", `Both pointers met at node ${loopStart} (value ${nodes[loopStart].value}) — that's where the loop begins.`));

  let pred = loopStart;
  while (next(pred) !== loopStart) {
    pred = next(pred) as number;
    steps.push(step(nodes, loopToIndex, pred, pred, loopStart, "find-predecessor", `Walking the loop to find the node right before it closes: now at node ${pred} (${nodes[pred].value}).`));
  }

  loopToIndex = null;
  steps.push(step(nodes, loopToIndex, pred, pred, loopStart, "remove", `Node ${pred} (value ${nodes[pred].value}) is the last node in the loop — set its next pointer to null. The loop is removed.`, true));

  return { operationLabel: "Detect & Remove Loop", steps };
}

export const detectRemoveLoopOperation: OperationDef<LoopInput, LoopState> = {
  id: "detect-remove",
  label: "Detect & Remove Loop",
  description: "Floyd's Tortoise and Hare: detect a cycle with a slow/fast pointer pair, then use a second phase to find exactly where the loop begins and unlink it.",
  run: runDetectRemoveLoop,
  complexity: { time: { single: "O(n)" }, space: "O(1)" },
  sourceByLanguage: {
    cpp: {
      code: `Node* detectAndRemoveLoop(Node* head) {
    Node *slow = head, *fast = head;
    while (fast != nullptr && fast->next != nullptr) {
        slow = slow->next;
        fast = fast->next->next;
        if (slow == fast) break;
    }
    if (fast == nullptr || fast->next == nullptr) return head;

    slow = head;
    while (slow != fast) {
        slow = slow->next;
        fast = fast->next;
    }
    while (fast->next != slow) {
        fast = fast->next;
    }
    fast->next = nullptr;
    return head;
}`,
      lineMap: { start: 3, "move-pointers": 5, meet: 6, "no-loop": 8, "reset-slow": 10, "find-start": 12, "found-start": 11, "find-predecessor": 15, remove: 18 },
    },
    python: {
      code: `def detect_and_remove_loop(head):
    slow = fast = head
    while fast is not None and fast.next is not None:
        slow = slow.next
        fast = fast.next.next
        if slow == fast:
            break
    else:
        return head

    slow = head
    while slow != fast:
        slow = slow.next
        fast = fast.next
    while fast.next != slow:
        fast = fast.next
    fast.next = None
    return head`,
      lineMap: { start: 3, "move-pointers": 4, meet: 6, "no-loop": 9, "reset-slow": 11, "find-start": 13, "found-start": 12, "find-predecessor": 16, remove: 17 },
    },
    java: {
      code: `Node detectAndRemoveLoop(Node head) {
    Node slow = head, fast = head;
    while (fast != null && fast.next != null) {
        slow = slow.next;
        fast = fast.next.next;
        if (slow == fast) break;
    }
    if (fast == null || fast.next == null) return head;

    slow = head;
    while (slow != fast) {
        slow = slow.next;
        fast = fast.next;
    }
    while (fast.next != slow) {
        fast = fast.next;
    }
    fast.next = null;
    return head;
}`,
      lineMap: { start: 3, "move-pointers": 5, meet: 6, "no-loop": 8, "reset-slow": 10, "find-start": 12, "found-start": 11, "find-predecessor": 15, remove: 18 },
    },
    c: {
      code: `Node* detectAndRemoveLoop(Node* head) {
    Node *slow = head, *fast = head;
    while (fast != NULL && fast->next != NULL) {
        slow = slow->next;
        fast = fast->next->next;
        if (slow == fast) break;
    }
    if (fast == NULL || fast->next == NULL) return head;

    slow = head;
    while (slow != fast) {
        slow = slow->next;
        fast = fast->next;
    }
    while (fast->next != slow) {
        fast = fast->next;
    }
    fast->next = NULL;
    return head;
}`,
      lineMap: { start: 3, "move-pointers": 5, meet: 6, "no-loop": 8, "reset-slow": 10, "find-start": 12, "found-start": 11, "find-predecessor": 15, remove: 18 },
    },
  },
};
