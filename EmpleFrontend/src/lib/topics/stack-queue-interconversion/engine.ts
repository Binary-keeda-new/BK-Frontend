import type { ExecutionStep, ExecutionTrace } from "@/lib/engine/types";
import type {
  ConversionState,
  PushViaQueueInput,
  PopViaQueueInput,
  EnqueueViaStacksInput,
  DequeueViaStacksInput,
} from "./types";

function step(
  primary: number[],
  secondary: number[],
  highlightIndex: number | null,
  highlightArray: ConversionState["highlightArray"],
  kind: ConversionState["kind"],
  resultValue: number | null,
  tag: string,
  explanation: string,
  isFinal = false
): ExecutionStep<ConversionState> {
  return {
    state: { primary: [...primary], secondary: [...secondary], highlightIndex, highlightArray, kind, resultValue },
    tag,
    explanation,
    isFinal,
  };
}

export function runPushViaQueue(input: PushViaQueueInput): ExecutionTrace<ConversionState> {
  const q = [...input.primary];
  const steps: ExecutionStep<ConversionState>[] = [];

  steps.push(step(q, [], null, null, "none", null, "start", `Pushing ${input.value}: enqueue it, then rotate the queue so it ends up at the front.`));
  q.push(input.value);
  steps.push(step(q, [], q.length - 1, "primary", "new", null, "enqueue", `Enqueued ${input.value} at the rear.`));

  const rotations = q.length - 1;
  for (let i = 0; i < rotations; i++) {
    const front = q.shift()!;
    q.push(front);
    steps.push(step(q, [], q.length - 1, "primary", "active", null, "rotate", `Rotate: move ${front} from the front to the rear.`));
  }

  steps.push(step(q, [], 0, "primary", "new", null, "done", `${input.value} is now at the front of the queue — exactly where a stack's top should be.`, true));
  return { operationLabel: "Push", steps };
}

export function runPopViaQueue(input: PopViaQueueInput): ExecutionTrace<ConversionState> {
  const q = [...input.primary];
  const steps: ExecutionStep<ConversionState>[] = [];

  if (q.length === 0) {
    steps.push(step(q, [], null, null, "error", null, "error", "Nothing to pop — the queue is empty.", true));
    return { operationLabel: "Pop", steps };
  }

  steps.push(step(q, [], 0, "primary", "active", null, "start", `The front of the queue (${q[0]}) is the stack's top, thanks to how push rotates.`));
  const popped = q.shift()!;
  steps.push(step(q, [], null, null, "removed", popped, "done", `Dequeued ${popped} — a plain dequeue is exactly a stack pop here.`, true));
  return { operationLabel: "Pop", steps };
}

export function runEnqueueViaStacks(input: EnqueueViaStacksInput): ExecutionTrace<ConversionState> {
  const inS = [...input.primary];
  const outS = [...input.secondary];
  const steps: ExecutionStep<ConversionState>[] = [];

  steps.push(step(inS, outS, null, null, "none", null, "start", `Enqueuing ${input.value}: always push new values onto the 'in' stack.`));
  inS.push(input.value);
  steps.push(step(inS, outS, inS.length - 1, "primary", "new", null, "done", `${input.value} pushed onto 'in'. Sizes: in=${inS.length}, out=${outS.length}.`, true));
  return { operationLabel: "Enqueue", steps };
}

export function runDequeueViaStacks(input: DequeueViaStacksInput): ExecutionTrace<ConversionState> {
  const inS = [...input.primary];
  const outS = [...input.secondary];
  const steps: ExecutionStep<ConversionState>[] = [];

  if (inS.length === 0 && outS.length === 0) {
    steps.push(step(inS, outS, null, null, "error", null, "error", "Nothing to dequeue — both stacks are empty.", true));
    return { operationLabel: "Dequeue", steps };
  }

  steps.push(step(inS, outS, null, null, "none", null, "start", "Dequeuing: 'out' should hand us the oldest value next."));

  if (outS.length === 0) {
    steps.push(step(inS, outS, null, null, "active", null, "transfer-start", "'out' is empty — transfer everything from 'in' to 'out', which reverses the order back to oldest-first."));
    while (inS.length > 0) {
      const v = inS.pop()!;
      outS.push(v);
      steps.push(step(inS, outS, outS.length - 1, "secondary", "active", null, "transfer", `Move ${v} from 'in' to 'out'.`));
    }
  }

  const popped = outS.pop()!;
  steps.push(step(inS, outS, null, null, "removed", popped, "done", `Pop ${popped} from 'out' — the oldest value, exactly a queue dequeue.`, true));
  return { operationLabel: "Dequeue", steps };
}
