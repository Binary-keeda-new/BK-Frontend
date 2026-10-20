import type { ExecutionStep, ExecutionTrace, OperationDef } from "@/lib/engine/types";
import type { ToggleBitsState, ToggleBitsInput } from "./types";

const BITS = 8;

function step(
  original: number,
  l: number,
  r: number,
  mask: number | null,
  result: number | null,
  stage: ToggleBitsState["stage"],
  tag: string,
  explanation: string,
  isFinal = false
): ExecutionStep<ToggleBitsState> {
  return { state: { original, bits: BITS, l, r, mask, result, stage }, tag, explanation, isFinal };
}

export function runToggleBits(input: ToggleBitsInput): ExecutionTrace<ToggleBitsState> {
  const { value, l, r } = input;
  const steps: ExecutionStep<ToggleBitsState>[] = [];

  if (value < 0 || value > 255 || l < 0 || r > 7 || l > r) {
    steps.push(step(value, l, r, null, null, "before", "error", "Enter a number between 0 and 255, and a range 0 ≤ l ≤ r ≤ 7.", true));
    return { operationLabel: "Toggle Bits in a Range", steps };
  }

  steps.push(step(value, l, r, null, null, "before", "start", `Toggling every bit of ${value} from position ${l} to position ${r}.`));

  const width = r - l + 1;
  const mask = ((1 << width) - 1) << l;
  steps.push(
    step(value, l, r, mask, null, "mask-built", "build-mask", `Build a mask with 1s in positions ${l}..${r}: ((1 << ${width}) - 1) << ${l} = ${mask}.`)
  );

  const result = value ^ mask;
  steps.push(step(value, l, r, mask, result, "after", "xor", `${value} ^ ${mask} = ${result}. XOR flips exactly the bits where the mask has a 1.`));

  steps.push(step(value, l, r, mask, result, "after", "done", `Bits ${l}..${r} of ${value} toggled. Result: ${result}.`, true));
  return { operationLabel: "Toggle Bits in a Range", steps };
}

export const toggleBitsOperation: OperationDef<ToggleBitsInput, ToggleBitsState> = {
  id: "toggle",
  label: "Toggle",
  description: "Flip every bit between two positions (inclusive) using a shifted mask and XOR.",
  run: runToggleBits,
  complexity: { time: { single: "O(1)" }, space: "O(1)" },
  sourceByLanguage: {
    cpp: {
      code: `int toggleBitsInRange(int n, int l, int r) {
    int mask = ((1 << (r - l + 1)) - 1) << l;
    return n ^ mask;
}`,
      lineMap: { start: 1, "build-mask": 2, xor: 3, done: 3 },
    },
    python: {
      code: `def toggle_bits_in_range(n, l, r):
    mask = ((1 << (r - l + 1)) - 1) << l
    return n ^ mask`,
      lineMap: { start: 1, "build-mask": 2, xor: 3, done: 3 },
    },
    java: {
      code: `int toggleBitsInRange(int n, int l, int r) {
    int mask = ((1 << (r - l + 1)) - 1) << l;
    return n ^ mask;
}`,
      lineMap: { start: 1, "build-mask": 2, xor: 3, done: 3 },
    },
    c: {
      code: `int toggleBitsInRange(int n, int l, int r) {
    int mask = ((1 << (r - l + 1)) - 1) << l;
    return n ^ mask;
}`,
      lineMap: { start: 1, "build-mask": 2, xor: 3, done: 3 },
    },
  },
};
