import type { ExecutionStep, ExecutionTrace } from "@/lib/engine/types";
import type { CountSetBitsState, CountSetBitsInput, CountMode } from "./types";

const BITS = 8;

function step(
  original: number,
  mode: CountMode,
  displayValue: number,
  highlightPositions: number[],
  count: number,
  tag: string,
  explanation: string,
  isFinal = false
): ExecutionStep<CountSetBitsState> {
  return { state: { original, bits: BITS, mode, displayValue, highlightPositions, count }, tag, explanation, isFinal };
}

export function runNaive(input: CountSetBitsInput): ExecutionTrace<CountSetBitsState> {
  const { value } = input;
  const steps: ExecutionStep<CountSetBitsState>[] = [];
  let count = 0;

  steps.push(step(value, "naive", value, [], 0, "start", `Checking each of the ${BITS} bits of ${value} one by one, from the most significant bit down.`));

  for (let i = BITS - 1; i >= 0; i--) {
    const bitVal = (value >> i) & 1;
    if (bitVal === 1) count++;
    steps.push(
      step(value, "naive", value, [i], count, "check", `Bit ${i}: (${value} >> ${i}) & 1 = ${bitVal}.${bitVal === 1 ? " It's set — count it." : ""}`)
    );
  }

  steps.push(step(value, "naive", value, [], count, "done", `Checked all ${BITS} bits. Total set bits: ${count}.`, true));
  return { operationLabel: "Naive (Check Every Bit)", steps };
}

export function runKernighan(input: CountSetBitsInput): ExecutionTrace<CountSetBitsState> {
  const { value } = input;
  const steps: ExecutionStep<CountSetBitsState>[] = [];
  let n = value;
  let count = 0;

  steps.push(
    step(value, "kernighan", n, [], 0, "start", `Starting with n = ${value}. Each step clears only the lowest set bit — far fewer iterations than checking every bit.`)
  );

  while (n !== 0) {
    const before = n;
    n = n & (n - 1);
    count++;
    steps.push(step(value, "kernighan", n, [], count, "clear", `n & (n - 1): ${before} & ${before - 1} = ${n}. Lowest set bit cleared. Count = ${count}.`));
  }

  steps.push(step(value, "kernighan", n, [], count, "done", `n reached 0 after ${count} iteration${count === 1 ? "" : "s"}. Total set bits: ${count}.`, true));
  return { operationLabel: "Brian Kernighan's Algorithm", steps };
}
