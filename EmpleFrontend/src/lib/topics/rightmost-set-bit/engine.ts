import type { ExecutionStep, ExecutionTrace, OperationDef } from "@/lib/engine/types";
import type { RightmostSetBitState, RightmostSetBitInput } from "./types";

const BITS = 8;

function step(
  value: number,
  negated: number,
  result: number,
  stage: RightmostSetBitState["stage"],
  tag: string,
  explanation: string,
  isFinal = false
): ExecutionStep<RightmostSetBitState> {
  return { state: { value, bits: BITS, negated, result, stage }, tag, explanation, isFinal };
}

export function runRightmostSetBit(input: RightmostSetBitInput): ExecutionTrace<RightmostSetBitState> {
  const { value } = input;
  const steps: ExecutionStep<RightmostSetBitState>[] = [];

  if (value < 0 || value > 255) {
    steps.push(step(value, 0, 0, "original", "error", "Enter a whole number between 0 and 255 (fits in 8 bits).", true));
    return { operationLabel: "Rightmost Set Bit", steps };
  }
  if (value === 0) {
    steps.push(step(value, 0, 0, "result", "done", "0 has no set bits, so there is no rightmost set bit.", true));
    return { operationLabel: "Rightmost Set Bit", steps };
  }

  steps.push(step(value, 0, 0, "original", "start", `n = ${value}. We'll isolate its lowest (rightmost) set bit using the trick n & (-n).`));

  const negated = (256 - value) & 0xff;
  steps.push(
    step(value, negated, 0, "negated", "negate", `-n in 8-bit two's complement: invert every bit of ${value} and add 1 → ${negated}. Every bit below the rightmost set bit flips to 1, every bit at or above it flips too, but the carry from adding 1 stops exactly at the rightmost set bit.`)
  );

  const result = value & negated;
  steps.push(
    step(value, negated, result, "result", "and", `n & (-n) = ${value} & ${negated} = ${result}. All bits disagree except the rightmost set bit, which both numbers share.`)
  );

  steps.push(step(value, negated, result, "result", "done", `Rightmost set bit of ${value} is ${result}.`, true));
  return { operationLabel: "Rightmost Set Bit", steps };
}

export const rightmostSetBitOperation: OperationDef<RightmostSetBitInput, RightmostSetBitState> = {
  id: "isolate",
  label: "Isolate",
  description: "Isolate the lowest set bit of a number using n & (-n).",
  run: runRightmostSetBit,
  complexity: { time: { single: "O(1)" }, space: "O(1)" },
  sourceByLanguage: {
    cpp: {
      code: `int rightmostSetBit(int n) {
    if (n == 0) return 0;
    return n & (-n);
}`,
      lineMap: { start: 1, negate: 3, and: 3, done: 3 },
    },
    python: {
      code: `def rightmost_set_bit(n):
    if n == 0:
        return 0
    return n & (-n)`,
      lineMap: { start: 1, negate: 4, and: 4, done: 4 },
    },
    java: {
      code: `int rightmostSetBit(int n) {
    if (n == 0) return 0;
    return n & (-n);
}`,
      lineMap: { start: 1, negate: 3, and: 3, done: 3 },
    },
    c: {
      code: `int rightmostSetBit(int n) {
    if (n == 0) return 0;
    return n & (-n);
}`,
      lineMap: { start: 1, negate: 3, and: 3, done: 3 },
    },
  },
};
