import type { ExecutionStep, ExecutionTrace } from "@/lib/engine/types";
import type { QueueState, EnqueueInput, QueueOnlyInput } from "./types";

const MAX_SIZE = 10;

function step(
  queue: number[],
  tag: string,
  explanation: string,
  highlight: number | null = null,
  kind: QueueState["kind"] = "active",
  metrics?: Record<string, number>,
  isFinal = false
): ExecutionStep<QueueState> {
  return { state: { queue: [...queue], highlight, kind }, tag, explanation, metrics, isFinal };
}

export function runEnqueue(input: EnqueueInput): ExecutionTrace<QueueState> {
  const queue = [...input.queue];
  const steps: ExecutionStep<QueueState>[] = [];

  if (queue.length >= MAX_SIZE) {
    steps.push(step(queue, "error", `Queue is full: capacity is ${MAX_SIZE}. Dequeue a value first.`, null, "error", undefined, true));
    return { operationLabel: "Enqueue", steps };
  }

  steps.push(step(queue, "start", `Enqueuing ${input.value} at the rear.`, queue.length, "active"));
  queue.push(input.value);
  steps.push(step(queue, "done", `${input.value} added at the rear. Queue size is ${queue.length}.`, queue.length - 1, "new", { size: queue.length }, true));

  return { operationLabel: "Enqueue", steps };
}

export function runDequeue(input: QueueOnlyInput): ExecutionTrace<QueueState> {
  const queue = [...input.queue];
  const steps: ExecutionStep<QueueState>[] = [];

  if (queue.length === 0) {
    steps.push(step(queue, "error", "Queue is empty. Nothing to dequeue.", null, "error", undefined, true));
    return { operationLabel: "Dequeue", steps };
  }

  steps.push(step(queue, "start", `Front element is ${queue[0]}.`, 0, "active"));
  const removed = queue.shift()!;
  steps.push(step(queue, "done", `Dequeued ${removed} from the front. Queue size is ${queue.length}.`, queue.length > 0 ? 0 : null, "removed", { size: queue.length }, true));

  return { operationLabel: "Dequeue", steps };
}

export function runFront(input: QueueOnlyInput): ExecutionTrace<QueueState> {
  const queue = [...input.queue];
  if (queue.length === 0) {
    return { operationLabel: "Front", steps: [step(queue, "error", "Queue is empty — there is no front element.", null, "error", undefined, true)] };
  }
  return { operationLabel: "Front", steps: [step(queue, "done", `Front element is ${queue[0]}.`, 0, "active", undefined, true)] };
}

export function runRear(input: QueueOnlyInput): ExecutionTrace<QueueState> {
  const queue = [...input.queue];
  if (queue.length === 0) {
    return { operationLabel: "Rear", steps: [step(queue, "error", "Queue is empty — there is no rear element.", null, "error", undefined, true)] };
  }
  return { operationLabel: "Rear", steps: [step(queue, "done", `Rear element is ${queue[queue.length - 1]}.`, queue.length - 1, "active", undefined, true)] };
}
