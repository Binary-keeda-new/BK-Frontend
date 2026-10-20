import type { ExecutionStep, ExecutionTrace } from "@/lib/engine/types";
import type { HeapState, HeapMode, InsertInput, ExtractInput, PeekInput, BuildInput } from "./types";

function step(
  heap: number[],
  mode: HeapMode,
  tag: string,
  explanation: string,
  highlight: number[] = [],
  kind: HeapState["highlightKind"] = "active",
  resultValue?: number,
  isFinal = false
): ExecutionStep<HeapState> {
  return {
    state: { heap: [...heap], highlightIndices: highlight, highlightKind: kind, mode, resultValue },
    tag,
    explanation,
    isFinal,
  };
}

function isBetter(mode: HeapMode, a: number, b: number): boolean {
  return mode === "min" ? a < b : a > b;
}

export function runInsert(input: InsertInput): ExecutionTrace<HeapState> {
  const heap = [...input.heap];
  const { mode, value } = input;
  const steps: ExecutionStep<HeapState>[] = [];

  steps.push(step(heap, mode, "start", `Adding ${value} to the end of the heap.`));
  heap.push(value);
  let index = heap.length - 1;
  steps.push(step(heap, mode, "insert-leaf", `${value} placed at index ${index}. Now bubble up to restore the heap property.`, [index], "new"));

  while (index > 0) {
    const parent = Math.floor((index - 1) / 2);
    steps.push(step(heap, mode, "compare", `Comparing index ${index} (${heap[index]}) with parent index ${parent} (${heap[parent]}).`, [index, parent], "compare"));
    if (isBetter(mode, heap[index], heap[parent])) {
      [heap[index], heap[parent]] = [heap[parent], heap[index]];
      steps.push(step(heap, mode, "swap", `Heap property violated — swapping index ${index} and ${parent}.`, [index, parent], "swap"));
      index = parent;
    } else {
      break;
    }
  }

  steps.push(step(heap, mode, "settle", `Heap property restored. Heap: [${heap.join(", ")}].`, [index], "new", undefined, true));
  return { operationLabel: "Insert", steps };
}

export function runExtract(input: ExtractInput): ExecutionTrace<HeapState> {
  const heap = [...input.heap];
  const { mode } = input;
  const steps: ExecutionStep<HeapState>[] = [];

  if (heap.length === 0) {
    steps.push(step(heap, mode, "error", "The heap is empty. Nothing to extract.", [], "none", undefined, true));
    return { operationLabel: "Extract", steps };
  }

  const removed = heap[0];
  steps.push(step(heap, mode, "start", `Removing the root (${removed}).`, [0], "removed"));
  const last = heap.pop()!;

  if (heap.length === 0) {
    steps.push(step(heap, mode, "settle", `Heap is now empty. Extracted ${removed}.`, [], "none", removed, true));
    return { operationLabel: "Extract", steps };
  }

  heap[0] = last;
  steps.push(step(heap, mode, "move-last", `Moved the last element (${last}) to the root. Now sift down to restore the heap property.`, [0], "active"));

  let index = 0;
  const n = heap.length;
  while (true) {
    const left = 2 * index + 1;
    const right = 2 * index + 2;
    let better = index;
    if (left < n && isBetter(mode, heap[left], heap[better])) better = left;
    if (right < n && isBetter(mode, heap[right], heap[better])) better = right;
    steps.push(
      step(heap, mode, "compare", `Comparing index ${index} (${heap[index]}) with its children.`, [index, left, right].filter((i) => i < n), "compare")
    );
    if (better === index) break;
    [heap[index], heap[better]] = [heap[better], heap[index]];
    steps.push(step(heap, mode, "swap", `Swapping index ${index} and ${better} to restore the heap property.`, [index, better], "swap"));
    index = better;
  }

  steps.push(step(heap, mode, "settle", `Extraction complete. Extracted ${removed}. Heap: [${heap.join(", ")}].`, [], "none", removed, true));
  return { operationLabel: "Extract", steps };
}

export function runPeek(input: PeekInput): ExecutionTrace<HeapState> {
  const heap = [...input.heap];
  const { mode } = input;

  if (heap.length === 0) {
    return { operationLabel: "Peek", steps: [step(heap, mode, "error", "The heap is empty — there is no root to peek at.", [], "none", undefined, true)] };
  }

  return {
    operationLabel: "Peek",
    steps: [step(heap, mode, "done", `Root element is ${heap[0]} (heap is not modified).`, [0], "active", heap[0], true)],
  };
}

export function runBuild(input: BuildInput): ExecutionTrace<HeapState> {
  const heap = [...input.array];
  const { mode } = input;
  const n = heap.length;
  const steps: ExecutionStep<HeapState>[] = [];

  steps.push(step(heap, mode, "start", `Building a ${mode === "min" ? "min" : "max"}-heap from [${heap.join(", ")}] using bottom-up heapify.`));

  for (let i = Math.floor(n / 2) - 1; i >= 0; i--) {
    let index = i;
    while (true) {
      const left = 2 * index + 1;
      const right = 2 * index + 2;
      let better = index;
      if (left < n && isBetter(mode, heap[left], heap[better])) better = left;
      if (right < n && isBetter(mode, heap[right], heap[better])) better = right;
      steps.push(
        step(heap, mode, "compare", `Sifting down from index ${index}: comparing with children.`, [index, left, right].filter((x) => x < n), "compare")
      );
      if (better === index) break;
      [heap[index], heap[better]] = [heap[better], heap[index]];
      steps.push(step(heap, mode, "swap", `Swapping index ${index} and ${better}.`, [index, better], "swap"));
      index = better;
    }
  }

  steps.push(step(heap, mode, "done", `Heap built: [${heap.join(", ")}].`, [], "none", undefined, true));
  return { operationLabel: "Build Heap", steps };
}
