import type { OperationDef } from "@/lib/engine/types";
import type {
  ConversionState,
  PushViaQueueInput,
  PopViaQueueInput,
  EnqueueViaStacksInput,
  DequeueViaStacksInput,
} from "./types";
import { runPushViaQueue, runPopViaQueue, runEnqueueViaStacks, runDequeueViaStacks } from "./engine";
import { pushViaQueueCode, popViaQueueCode, enqueueViaStacksCode, dequeueViaStacksCode } from "./code";

type AnyInput = PushViaQueueInput | PopViaQueueInput | EnqueueViaStacksInput | DequeueViaStacksInput;

export const conversionOperations: OperationDef<AnyInput, ConversionState>[] = [
  {
    id: "push-via-queue",
    label: "Stack: Push",
    description: "Implement a stack's push using a single queue: enqueue the new value, then rotate the queue so it ends up at the front.",
    run: (input) => runPushViaQueue(input as PushViaQueueInput),
    sourceByLanguage: pushViaQueueCode,
    complexity: { time: { single: "O(n) — the rotation touches every earlier element" }, space: "O(1) extra" },
  },
  {
    id: "pop-via-queue",
    label: "Stack: Pop",
    description: "Pop is just a dequeue — the rotation during push already guaranteed the most recent value sits at the front.",
    run: (input) => runPopViaQueue(input as PopViaQueueInput),
    sourceByLanguage: popViaQueueCode,
    complexity: { time: { single: "O(1)" }, space: "O(1)" },
  },
  {
    id: "enqueue-via-stacks",
    label: "Queue: Enqueue",
    description: "Implement a queue's enqueue using two stacks: always push the new value onto the 'in' stack.",
    run: (input) => runEnqueueViaStacks(input as EnqueueViaStacksInput),
    sourceByLanguage: enqueueViaStacksCode,
    complexity: { time: { single: "O(1)" }, space: "O(1)" },
  },
  {
    id: "dequeue-via-stacks",
    label: "Queue: Dequeue",
    description: "If 'out' is empty, pour all of 'in' into it (reversing the order back to oldest-first), then pop from 'out'.",
    run: (input) => runDequeueViaStacks(input as DequeueViaStacksInput),
    sourceByLanguage: dequeueViaStacksCode,
    complexity: { time: { best: "O(1) — 'out' already has values", worst: "O(n) — a full transfer is needed" }, space: "O(1) extra" },
  },
];
