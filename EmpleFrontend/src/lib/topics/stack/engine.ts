import type { ExecutionStep, ExecutionTrace } from "@/lib/engine/types";
import type { StackState, PushInput, StackOnlyInput } from "./types";

export const MAX_SIZE = 10;

function step(
  stack: number[],
  top: number,
  tag: string,
  explanation: string,
  highlight: number | null = null,
  kind: StackState["kind"] = "active",
  metrics?: Record<string, number>,
  isFinal = false
): ExecutionStep<StackState> {
  return { state: { stack: [...stack], highlight, kind, top }, tag, explanation, metrics, isFinal };
}

export function runPush(input: PushInput): ExecutionTrace<StackState> {
  const stack = [...input.stack];
  const steps: ExecutionStep<StackState>[] = [];
  const topBefore = stack.length - 1;
  const isFull = topBefore === MAX_SIZE - 1;

  steps.push(
    step(
      stack,
      topBefore,
      "check",
      `Check capacity: is top (${topBefore}) == the max index (${MAX_SIZE - 1})? ${
        isFull ? "Yes — the stack is full." : "No — there's room for one more."
      }`,
      null,
      "active"
    )
  );

  if (isFull) {
    steps.push(step(stack, topBefore, "error", `Stack overflow: capacity is ${MAX_SIZE}. Pop a value first.`, null, "error", undefined, true));
    return { operationLabel: "Push", steps };
  }

  const topAfter = topBefore + 1;
  steps.push(
    step(
      stack,
      topAfter,
      "increment",
      `++top → top is now ${topAfter}. That's the empty slot where ${input.value} will land.`,
      topAfter,
      "pending"
    )
  );

  stack.push(input.value);
  steps.push(
    step(
      stack,
      topAfter,
      "done",
      `data[${topAfter}] = ${input.value}. ${input.value} is now on top. Stack size is ${stack.length}.`,
      topAfter,
      "new",
      { size: stack.length },
      true
    )
  );

  return { operationLabel: "Push", steps };
}

export function runPop(input: StackOnlyInput): ExecutionTrace<StackState> {
  const stack = [...input.stack];
  const steps: ExecutionStep<StackState>[] = [];
  const top = stack.length - 1;
  const isEmpty = top === -1;

  steps.push(
    step(
      stack,
      top,
      "check",
      `Check: is top == -1 (empty)? top = ${top}. ${isEmpty ? "Yes — nothing to pop." : "No — there's a top element to remove."}`,
      null,
      "active"
    )
  );

  if (isEmpty) {
    steps.push(step(stack, top, "error", "Stack underflow: the stack is empty. Nothing to pop.", null, "error", undefined, true));
    return { operationLabel: "Pop", steps };
  }

  steps.push(step(stack, top, "read", `Read data[${top}] = ${stack[top]}. This is the value that will be returned.`, top, "active"));

  const popped = stack.pop()!;
  const newTop = top - 1;
  steps.push(
    step(
      stack,
      newTop,
      "done",
      `--top → top is now ${newTop}. Popped ${popped}. Stack size is ${stack.length}.`,
      newTop >= 0 ? newTop : null,
      "active",
      { size: stack.length },
      true
    )
  );

  return { operationLabel: "Pop", steps };
}

export function runPeek(input: StackOnlyInput): ExecutionTrace<StackState> {
  const stack = [...input.stack];
  const steps: ExecutionStep<StackState>[] = [];
  const top = stack.length - 1;
  const isEmpty = top === -1;

  steps.push(
    step(
      stack,
      top,
      "check",
      `Check: is top == -1 (empty)? top = ${top}. ${isEmpty ? "Yes — there's nothing to peek at." : "No — reading the top value."}`,
      null,
      "active"
    )
  );

  if (isEmpty) {
    steps.push(step(stack, top, "error", "The stack is empty — there is no top element to peek at.", null, "error", undefined, true));
    return { operationLabel: "Peek", steps };
  }

  steps.push(step(stack, top, "done", `Top element is data[${top}] = ${stack[top]} (stack is not modified).`, top, "active", undefined, true));
  return { operationLabel: "Peek", steps };
}

export function runIsEmpty(input: StackOnlyInput): ExecutionTrace<StackState> {
  const stack = [...input.stack];
  const top = stack.length - 1;
  const empty = top === -1;
  return {
    operationLabel: "Is Empty",
    steps: [
      step(
        stack,
        top,
        "done",
        empty ? "top == -1, so the stack is empty." : `top = ${top} (≠ -1) — the stack is not empty, it has ${stack.length} element(s).`,
        null,
        "none",
        undefined,
        true
      ),
    ],
  };
}
