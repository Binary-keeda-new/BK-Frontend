import type { OperationDef } from "@/lib/engine/types";
import type { CountSetBitsState, CountSetBitsInput } from "./types";
import { runNaive, runKernighan } from "./engine";
import { naiveCode, kernighanCode } from "./code";

export const countSetBitsOperations: OperationDef<CountSetBitsInput, CountSetBitsState>[] = [
  {
    id: "naive",
    label: "Naive",
    description: "Check every one of the 8 bits, one at a time.",
    run: runNaive,
    sourceByLanguage: naiveCode,
    complexity: { time: { single: "O(bits) — always checks every bit" }, space: "O(1)" },
  },
  {
    id: "kernighan",
    label: "Kernighan's",
    description: "Repeatedly clear the lowest set bit with n & (n - 1) until n is 0.",
    run: runKernighan,
    sourceByLanguage: kernighanCode,
    complexity: { time: { single: "O(set bits) — only loops once per 1-bit" }, space: "O(1)" },
  },
];
