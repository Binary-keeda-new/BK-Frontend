import type { OperationDef } from "@/lib/engine/types";
import type { QueueState, EnqueueInput, QueueOnlyInput } from "./types";
import { runEnqueue, runDequeue, runFront, runRear } from "./engine";
import { enqueueCode, dequeueCode, frontCode, rearCode } from "./code";

export const queueOperations: OperationDef<EnqueueInput | QueueOnlyInput, QueueState>[] = [
  {
    id: "enqueue",
    label: "Enqueue",
    description: "Add a new value to the rear of the queue.",
    run: (input) => runEnqueue(input as EnqueueInput),
    sourceByLanguage: enqueueCode,
    complexity: { time: { single: "O(1)" }, space: "O(1)" },
  },
  {
    id: "dequeue",
    label: "Dequeue",
    description: "Remove and return the value at the front of the queue.",
    run: (input) => runDequeue(input as QueueOnlyInput),
    sourceByLanguage: dequeueCode,
    complexity: { time: { single: "O(1)" }, space: "O(1)" },
  },
  {
    id: "front",
    label: "Front",
    description: "Look at the front value without removing it.",
    run: (input) => runFront(input as QueueOnlyInput),
    sourceByLanguage: frontCode,
    complexity: { time: { single: "O(1)" }, space: "O(1)" },
  },
  {
    id: "rear",
    label: "Rear",
    description: "Look at the rear value without removing it.",
    run: (input) => runRear(input as QueueOnlyInput),
    sourceByLanguage: rearCode,
    complexity: { time: { single: "O(1)" }, space: "O(1)" },
  },
];
