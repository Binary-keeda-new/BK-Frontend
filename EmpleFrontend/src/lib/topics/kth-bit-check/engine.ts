import type { ExecutionStep, ExecutionTrace, OperationDef } from "@/lib/engine/types";
import type { KthBitState, KthBitInput } from "./types";

const BITS = 8;

function step(
  value: number,
  k: number,
  shifted: number | null,
  isSet: boolean | null,
  tag: string,
  explanation: string,
  isFinal = false
): ExecutionStep<KthBitState> {
  return { state: { value, bits: BITS, k, shifted, isSet }, tag, explanation, isFinal };
}

export function runKthBitCheck(input: KthBitInput): ExecutionTrace<KthBitState> {
  const { value, k } = input;
  const steps: ExecutionStep<KthBitState>[] = [];

  if (value < 0 || value > 255 || k < 0 || k > 7) {
    steps.push(step(value, k, null, null, "error", "Enter a number between 0 and 255, and a bit position k between 0 and 7.", true));
    return { operationLabel: "Kth Bit Check", steps };
  }

  steps.push(step(value, k, null, null, "start", `Checking whether bit ${k} of ${value} is set.`));

  const shifted = value >> k;
  steps.push(step(value, k, shifted, null, "shift", `${value} >> ${k} = ${shifted}. Bit ${k} is now in the rightmost position.`));

  const bit = shifted & 1;
  const isSet = bit === 1;
  steps.push(step(value, k, shifted, isSet, "mask", `${shifted} & 1 = ${bit}.`));

  steps.push(step(value, k, shifted, isSet, "done", `Bit ${k} of ${value} is ${isSet ? "SET (1)" : "NOT SET (0)"}.`, true));
  return { operationLabel: "Kth Bit Check", steps };
}

export const kthBitCheckOperation: OperationDef<KthBitInput, KthBitState> = {
  id: "check",
  label: "Check",
  description: "Determine whether bit k (0-indexed from the right) of a number is set, using (n >> k) & 1.",
  run: runKthBitCheck,
  complexity: { time: { single: "O(1)" }, space: "O(1)" },
  sourceByLanguage: {
    cpp: {
      code: `bool isBitSet(int n, int k) {
    int shifted = n >> k;
    return (shifted & 1) == 1;
}`,
      lineMap: { start: 1, shift: 2, mask: 3, done: 3 },
    },
    python: {
      code: `def is_bit_set(n, k):
    shifted = n >> k
    return (shifted & 1) == 1`,
      lineMap: { start: 1, shift: 2, mask: 3, done: 3 },
    },
    java: {
      code: `boolean isBitSet(int n, int k) {
    int shifted = n >> k;
    return (shifted & 1) == 1;
}`,
      lineMap: { start: 1, shift: 2, mask: 3, done: 3 },
    },
    c: {
      code: `int isBitSet(int n, int k) {
    int shifted = n >> k;
    return (shifted & 1) == 1;
}`,
      lineMap: { start: 1, shift: 2, mask: 3, done: 3 },
    },
  },
};
