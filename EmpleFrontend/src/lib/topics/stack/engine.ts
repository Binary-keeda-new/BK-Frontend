import type { ExecutionStep, ExecutionTrace } from "@/lib/engine/types";
import type { StackState, PushInput, StackOnlyInput } from "./types";

const MAX_SIZE = 10;

function step(
  stack: number[],
  tag: string,
  explanation: string,
  highlight: number | null = null,
  kind: StackState["kind"] = "active",
  metrics?: Record<string, number>,
  isFinal = false
): ExecutionStep<StackState> {
  return { state: { stack: [...stack], highlight, kind }, tag, explanation, metrics, isFinal };
}

export function runPush(input: PushInput): ExecutionTrace<StackState> {
  const stack = [...input.stack];
  const steps: ExecutionStep<StackState>[] = [];

  if (stack.length >= MAX_SIZE) {
    steps.push(step(stack, "error", `Stack overflow: capacity is ${MAX_SIZE}. Pop a value first.`, null, "error"));
    return { operationLabel: "Push", steps };
  }

  steps.push(step(stack, "start", `Pushing ${input.value} onto the stack.`, stack.length, "active"));
  stack.push(input.value);
  steps.push(step(stack, "done", `${input.value} is now on top. Stack size is ${stack.length}.`, stack.length - 1, "new", { size: stack.length }, true));

  return { operationLabel: "Push", steps };
}

export function runPop(input: StackOnlyInput): ExecutionTrace<StackState> {
  const stack = [...input.stack];
  const steps: ExecutionStep<StackState>[] = [];

  if (stack.length === 0) {
    steps.push(step(stack, "error", "Stack underflow: the stack is empty. Nothing to pop.", null, "error", undefined, true));
    return { operationLabel: "Pop", steps };
  }

  const top = stack.length - 1;
  steps.push(step(stack, "start", `Top element is ${stack[top]}.`, top, "active"));
  const popped = stack.pop()!;
  steps.push(step(stack, "done", `Popped ${popped}. Stack size is ${stack.length}.`, stack.length - 1 >= 0 ? stack.length - 1 : null, "removed", { size: stack.length }, true));

  return { operationLabel: "Pop", steps };
}

export function runPeek(input: StackOnlyInput): ExecutionTrace<StackState> {
  const stack = [...input.stack];
  const steps: ExecutionStep<StackState>[] = [];

  if (stack.length === 0) {
    steps.push(step(stack, "error", "The stack is empty — there is no top element to peek at.", null, "error", undefined, true));
    return { operationLabel: "Peek", steps };
  }

  const top = stack.length - 1;
  steps.push(step(stack, "done", `Top element is ${stack[top]} (stack is not modified).`, top, "active", undefined, true));
  return { operationLabel: "Peek", steps };
}

export function runIsEmpty(input: StackOnlyInput): ExecutionTrace<StackState> {
  const stack = [...input.stack];
  const empty = stack.length === 0;
  return {
    operationLabel: "Is Empty",
    steps: [step(stack, "done", empty ? "The stack is empty." : `The stack is not empty — it has ${stack.length} element(s).`, null, "none", undefined, true)],
  };
}
