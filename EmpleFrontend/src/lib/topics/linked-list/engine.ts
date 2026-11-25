import type { ExecutionStep, ExecutionTrace } from "@/lib/engine/types";
import type { LinkedListState, LinkedListNode, InsertInput, DeleteInput, SearchInput, TraverseInput } from "./types";

function step(
  nodes: LinkedListNode[],
  tag: string,
  explanation: string,
  highlightIds: number[] = [],
  highlightKind: LinkedListState["highlightKind"] = "none",
  metrics?: Record<string, number>,
  isFinal = false,
  pendingNode: LinkedListNode | null = null
): ExecutionStep<LinkedListState> {
  return { state: { nodes: [...nodes], highlightIds, highlightKind, pendingNode }, tag, explanation, metrics, isFinal };
}

export function runInsert(input: InsertInput): ExecutionTrace<LinkedListState> {
  const nodes = [...input.nodes];
  const { index, value, newId } = input;
  const steps: ExecutionStep<LinkedListState>[] = [];

  if (index < 0 || index > nodes.length) {
    steps.push(step(nodes, "error", `Index ${index} is out of bounds [0, ${nodes.length}]. No insertion performed.`, [], "none", undefined, true));
    return { operationLabel: "Insert", steps };
  }

  const newNode: LinkedListNode = { id: newId, value };

  steps.push(
    step(
      nodes,
      "create",
      `new Node(${value}): a fresh node is allocated in memory, holding value ${value} and a next pointer that isn't wired up yet.`,
      [newId],
      "new",
      undefined,
      false,
      newNode
    )
  );

  for (let i = 0; i < index; i++) {
    steps.push(
      step(
        nodes,
        "traverse",
        `Moving the pointer forward: now at node ${nodes[i].value} (position ${i}).`,
        [nodes[i].id],
        "active",
        undefined,
        false,
        newNode
      )
    );
  }

  nodes.splice(index, 0, newNode);

  if (index === 0) {
    steps.push(step(nodes, "link-head", "New node points to the old head; head now points to the new node.", [newId], "new"));
  } else {
    steps.push(step(nodes, "link", "The predecessor's next pointer is rewired through the new node.", [newId], "new"));
  }

  steps.push(step(nodes, "done", `Insertion complete. List is now [${nodes.map((n) => n.value).join(" → ")}].`, [newId], "new", undefined, true));
  return { operationLabel: "Insert", steps };
}

export function runDelete(input: DeleteInput): ExecutionTrace<LinkedListState> {
  const nodes = [...input.nodes];
  const { index } = input;
  const steps: ExecutionStep<LinkedListState>[] = [];

  if (nodes.length === 0) {
    steps.push(step(nodes, "error", "The list is empty. Nothing to delete.", [], "none", undefined, true));
    return { operationLabel: "Delete", steps };
  }
  if (index < 0 || index >= nodes.length) {
    steps.push(step(nodes, "error", `Index ${index} is out of bounds [0, ${nodes.length - 1}]. No deletion performed.`, [], "none", undefined, true));
    return { operationLabel: "Delete", steps };
  }

  const removedId = nodes[index].id;
  const removedValue = nodes[index].value;
  steps.push(step(nodes, "start", `Deleting node at position ${index} (value ${removedValue}).`, [removedId], "removed"));

  for (let i = 0; i < index - 1; i++) {
    steps.push(step(nodes, "traverse", `Moving the pointer forward: now at node ${nodes[i].value} (position ${i}).`, [nodes[i].id], "active"));
  }

  nodes.splice(index, 1);

  if (index === 0) {
    steps.push(step(nodes, "unlink-head", "Head pointer moves to the second node, dropping the old head.", [], "none"));
  } else {
    steps.push(step(nodes, "unlink", "The predecessor's next pointer skips over the removed node.", [], "none"));
  }

  steps.push(step(nodes, "done", `Deletion complete. List is now [${nodes.map((n) => n.value).join(" → ")}]${nodes.length === 0 ? " (empty)" : ""}.`, [], "none", undefined, true));
  return { operationLabel: "Delete", steps };
}

export function runSearch(input: SearchInput): ExecutionTrace<LinkedListState> {
  const nodes = [...input.nodes];
  const { target } = input;
  const steps: ExecutionStep<LinkedListState>[] = [];

  steps.push(step(nodes, "start", `Searching for ${target}, starting at the head.`));

  for (let i = 0; i < nodes.length; i++) {
    steps.push(step(nodes, "compare", `Checking node at position ${i}: value ${nodes[i].value}.`, [nodes[i].id], "compare"));
    if (nodes[i].value === target) {
      steps.push(step(nodes, "found", `Found ${target} at position ${i}!`, [nodes[i].id], "new", undefined, true));
      return { operationLabel: "Search", steps };
    }
  }

  steps.push(step(nodes, "not-found", `Reached the end (null). ${target} is not in the list.`, [], "none", undefined, true));
  return { operationLabel: "Search", steps };
}

export function runTraverse(input: TraverseInput): ExecutionTrace<LinkedListState> {
  const nodes = [...input.nodes];
  const steps: ExecutionStep<LinkedListState>[] = [];

  if (nodes.length === 0) {
    steps.push(step(nodes, "done", "The list is empty.", [], "none", undefined, true));
    return { operationLabel: "Traverse", steps };
  }

  steps.push(step(nodes, "start", "Starting traversal at the head."));
  for (let i = 0; i < nodes.length; i++) {
    steps.push(step(nodes, "visit", `Visiting node at position ${i}: value ${nodes[i].value}.`, [nodes[i].id], "active"));
  }
  steps.push(step(nodes, "done", `Reached the end (null). Traversal order: [${nodes.map((n) => n.value).join(" → ")}].`, [], "none", undefined, true));
  return { operationLabel: "Traverse", steps };
}
