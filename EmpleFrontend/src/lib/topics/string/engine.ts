import type { ExecutionStep, ExecutionTrace } from "@/lib/engine/types";
import type { StringState, AccessInput, InsertInput, UpdateInput, DeleteInput } from "./types";

function step(
  chars: string[],
  tag: string,
  explanation: string,
  highlight: number[] = [],
  highlightKind: StringState["highlightKind"] = "active",
  resultChar?: string,
  isFinal = false
): ExecutionStep<StringState> {
  return { state: { chars: [...chars], highlight, highlightKind, resultChar }, tag, explanation, isFinal };
}

export function runAccess(input: AccessInput): ExecutionTrace<StringState> {
  const chars = [...input.chars];
  const { index } = input;
  const steps: ExecutionStep<StringState>[] = [];

  if (index < 0 || index >= chars.length) {
    steps.push(step(chars, "error", `Index ${index} is out of bounds [0, ${chars.length - 1}].`, [], "none", undefined, true));
    return { operationLabel: "Access", steps };
  }

  steps.push(step(chars, "start", `Jumping directly to index ${index} — character access is O(1).`, [index], "active"));
  steps.push(step(chars, "done", `str[${index}] = '${chars[index]}'.`, [index], "active", chars[index], true));
  return { operationLabel: "Access", steps };
}

export function runInsert(input: InsertInput): ExecutionTrace<StringState> {
  const chars = [...input.chars];
  const { index, char } = input;
  const steps: ExecutionStep<StringState>[] = [];

  if (index < 0 || index > chars.length) {
    steps.push(step(chars, "error", `Index ${index} is out of bounds [0, ${chars.length}].`, [], "none", undefined, true));
    return { operationLabel: "Insert", steps };
  }

  steps.push(step(chars, "start", `Inserting '${char}' at index ${index}.`, [index], "active"));
  chars.push(chars[chars.length - 1] ?? " ");
  for (let i = chars.length - 1; i > index; i--) {
    chars[i] = chars[i - 1];
    steps.push(step(chars, "shift", `Shifting character at index ${i - 1} to index ${i}.`, [i - 1, i], "shift"));
  }
  chars[index] = char;
  steps.push(step(chars, "place", `Placing '${char}' at index ${index}.`, [index], "new"));
  steps.push(step(chars, "done", `Insertion complete: "${chars.join("")}".`, [index], "new", undefined, true));
  return { operationLabel: "Insert", steps };
}

export function runUpdate(input: UpdateInput): ExecutionTrace<StringState> {
  const chars = [...input.chars];
  const { index, char } = input;
  const steps: ExecutionStep<StringState>[] = [];

  if (index < 0 || index >= chars.length) {
    steps.push(step(chars, "error", `Index ${index} is out of bounds [0, ${chars.length - 1}].`, [], "none", undefined, true));
    return { operationLabel: "Update", steps };
  }

  steps.push(step(chars, "start", `Updating index ${index}: '${chars[index]}' → '${char}'.`, [index], "active"));
  chars[index] = char;
  steps.push(step(chars, "done", `Update complete: "${chars.join("")}".`, [index], "new", undefined, true));
  return { operationLabel: "Update", steps };
}

export function runDelete(input: DeleteInput): ExecutionTrace<StringState> {
  const chars = [...input.chars];
  const { index } = input;
  const steps: ExecutionStep<StringState>[] = [];

  if (index < 0 || index >= chars.length) {
    steps.push(step(chars, "error", `Index ${index} is out of bounds [0, ${chars.length - 1}].`, [], "none", undefined, true));
    return { operationLabel: "Delete", steps };
  }

  const removed = chars[index];
  steps.push(step(chars, "start", `Deleting '${removed}' at index ${index}.`, [index], "removed"));
  for (let i = index; i < chars.length - 1; i++) {
    chars[i] = chars[i + 1];
    steps.push(step(chars, "shift", `Shifting character at index ${i + 1} left to index ${i}.`, [i, i + 1], "shift"));
  }
  chars.pop();
  steps.push(step(chars, "done", `Deletion complete: "${chars.join("")}".`, [], "none", undefined, true));
  return { operationLabel: "Delete", steps };
}
