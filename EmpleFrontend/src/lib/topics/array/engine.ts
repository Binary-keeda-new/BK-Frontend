import type { ExecutionTrace, ExecutionStep } from "@/lib/engine/types";
import type { ArrayState, InsertInput, DeleteInput, UpdateInput } from "./types";

function step(
  array: number[],
  capacity: number,
  tag: string,
  explanation: string,
  highlight: number[] = [],
  highlightKind: ArrayState["highlightKind"] = "active",
  metrics?: Record<string, number>,
  isFinal = false
): ExecutionStep<ArrayState> {
  return {
    state: { array: [...array], capacity, highlight, highlightKind },
    tag,
    explanation,
    metrics,
    isFinal,
  };
}

export function runInsert(input: InsertInput): ExecutionTrace<ArrayState> {
  const arr = [...input.array];
  let capacity = input.capacity;
  const { index, value } = input;
  const steps: ExecutionStep<ArrayState>[] = [];

  if (index < 0 || index > arr.length) {
    steps.push(
      step(arr, capacity, "error", `Index ${index} is out of bounds [0, ${arr.length}]. No insertion performed.`, [], "none")
    );
    return { operationLabel: "Insert", steps };
  }

  steps.push(step(arr, capacity, "start", `Inserting ${value} at index ${index}. Array length is ${arr.length}, capacity is ${capacity}.`, [index], "active"));

  if (arr.length + 1 > capacity) {
    const oldCapacity = capacity;
    capacity = capacity * 2;
    steps.push(step(arr, capacity, "grow", `Array is full (capacity ${oldCapacity}). Allocating a new block and doubling capacity to ${capacity} — this is why dynamic-array append is only amortized O(1).`, [], "grow"));
  }

  arr.push(arr[arr.length - 1]);
  for (let i = arr.length - 1; i > index; i--) {
    arr[i] = arr[i - 1];
    steps.push(step(arr, capacity, "shift", `Shifting element at index ${i - 1} to index ${i} to make room.`, [i - 1, i], "shift"));
  }

  arr[index] = value;
  steps.push(step(arr, capacity, "place", `Placing ${value} at index ${index}.`, [index], "new"));

  steps.push(
    step(arr, capacity, "done", `Insertion complete. Array is now [${arr.join(", ")}], length ${arr.length}.`, [index], "new", { length: arr.length }, true)
  );

  return { operationLabel: "Insert", steps };
}

export function runDelete(input: DeleteInput): ExecutionTrace<ArrayState> {
  const arr = [...input.array];
  const capacity = input.capacity;
  const { index } = input;
  const steps: ExecutionStep<ArrayState>[] = [];

  if (arr.length === 0) {
    steps.push(step(arr, capacity, "error", "Array is empty. Nothing to delete.", [], "none"));
    return { operationLabel: "Delete", steps };
  }
  if (index < 0 || index >= arr.length) {
    steps.push(step(arr, capacity, "error", `Index ${index} is out of bounds [0, ${arr.length - 1}]. No deletion performed.`, [], "none"));
    return { operationLabel: "Delete", steps };
  }

  const removedValue = arr[index];
  steps.push(step(arr, capacity, "start", `Deleting value ${removedValue} at index ${index}.`, [index], "removed"));

  for (let i = index; i < arr.length - 1; i++) {
    arr[i] = arr[i + 1];
    steps.push(step(arr, capacity, "shift", `Shifting element at index ${i + 1} left to index ${i}.`, [i, i + 1], "shift"));
  }
  arr.pop();

  steps.push(
    step(arr, capacity, "done", `Deletion complete. Array is now [${arr.join(", ")}], length ${arr.length}.`, [], "none", { length: arr.length }, true)
  );

  return { operationLabel: "Delete", steps };
}

export function runUpdate(input: UpdateInput): ExecutionTrace<ArrayState> {
  const arr = [...input.array];
  const capacity = input.capacity;
  const { index, value } = input;
  const steps: ExecutionStep<ArrayState>[] = [];

  if (index < 0 || index >= arr.length) {
    steps.push(step(arr, capacity, "error", `Index ${index} is out of bounds [0, ${arr.length - 1}]. No update performed.`, [], "none"));
    return { operationLabel: "Update", steps };
  }

  const oldValue = arr[index];
  steps.push(step(arr, capacity, "start", `Updating index ${index}: ${oldValue} → ${value}.`, [index], "compare"));

  arr[index] = value;
  steps.push(
    step(arr, capacity, "done", `Update complete. Index ${index} now holds ${value}.`, [index], "new", undefined, true)
  );

  return { operationLabel: "Update", steps };
}
