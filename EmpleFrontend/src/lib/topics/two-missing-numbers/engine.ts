import type { ExecutionStep, ExecutionTrace, OperationDef } from "@/lib/engine/types";
import type { TwoMissingState, TwoMissingInput, SequenceItem } from "./types";

function step(
  n: number,
  array: number[],
  sequence: SequenceItem[],
  tag: string,
  explanation: string,
  fields: Partial<Omit<TwoMissingState, "n" | "array" | "sequence">>,
  isFinal = false
): ExecutionStep<TwoMissingState> {
  return {
    state: {
      n,
      array: [...array],
      sequence: [...sequence],
      processedIndex: fields.processedIndex ?? null,
      phase: fields.phase ?? "xor",
      xorAll: fields.xorAll ?? 0,
      diffBit: fields.diffBit ?? null,
      x: fields.x ?? 0,
      y: fields.y ?? 0,
    },
    tag,
    explanation,
    isFinal,
  };
}

export function runTwoMissing(input: TwoMissingInput): ExecutionTrace<TwoMissingState> {
  const { array, n } = input;
  const steps: ExecutionStep<TwoMissingState>[] = [];

  if (n < 3 || array.length !== n - 2) {
    steps.push(
      step(n, array, [], "error", `Expected an array of length ${n - 2} holding 1..${n} with exactly two missing — got length ${array.length}.`, {}, true)
    );
    return { operationLabel: "Find Two Missing Numbers", steps };
  }

  const sequence: SequenceItem[] = [
    ...Array.from({ length: n }, (_, i) => ({ value: i + 1, source: "range" as const })),
    ...array.map((v) => ({ value: v, source: "array" as const })),
  ];

  steps.push(
    step(n, array, sequence, "start", `XOR every number 1..${n} together with every array element. Both missing numbers x and y appear only once (from the range), so the result is x ^ y.`, { phase: "xor" })
  );

  let xorAll = 0;
  for (let i = 0; i < sequence.length; i++) {
    xorAll ^= sequence[i].value;
    steps.push(
      step(n, array, sequence, "xor-step", `XOR in ${sequence[i].value} (${sequence[i].source === "range" ? "from 1.." + n : "from the array"}). Running XOR = ${xorAll}.`, {
        phase: "xor", xorAll, processedIndex: i,
      })
    );
  }

  const diffBit = xorAll & -xorAll;
  steps.push(
    step(n, array, sequence, "diff-bit", `x ^ y = ${xorAll}. Its rightmost set bit (${diffBit}) is a bit where x and y differ — use it to split every number into two groups.`, {
      phase: "partition", xorAll, diffBit,
    })
  );

  let x = 0;
  let y = 0;
  for (let i = 0; i < sequence.length; i++) {
    const v = sequence[i].value;
    if (v & diffBit) {
      x ^= v;
    } else {
      y ^= v;
    }
    steps.push(
      step(n, array, sequence, "partition-step", `${v} has bit ${diffBit} ${v & diffBit ? "set" : "unset"} — XOR it into ${v & diffBit ? "group X" : "group Y"}. x=${x}, y=${y}.`, {
        phase: "partition", xorAll, diffBit, x, y, processedIndex: i,
      })
    );
  }

  const lo = Math.min(x, y);
  const hi = Math.max(x, y);
  steps.push(
    step(n, array, sequence, "done", `Every number from 1..${n} that IS present cancels out within its group (it appears in both the range pass and the array pass). Only the two missing numbers survive: ${lo} and ${hi}.`, {
      phase: "done", xorAll, diffBit, x: lo, y: hi,
    }, true)
  );

  return { operationLabel: "Find Two Missing Numbers", steps };
}

export const twoMissingOperation: OperationDef<TwoMissingInput, TwoMissingState> = {
  id: "find",
  label: "Find Two Missing Numbers",
  description:
    "An array holds the numbers 1..n with exactly two missing. Find both using an XOR partition: XOR everything together to get x^y, use its rightmost set bit to split all numbers into two groups, then XOR each group separately.",
  run: runTwoMissing,
  complexity: { time: { single: "O(n)" }, space: "O(1)" },
  sourceByLanguage: {
    cpp: {
      code: `pair<int,int> findTwoMissing(vector<int>& arr, int n) {
    int xorAll = 0;
    for (int i = 1; i <= n; i++) xorAll ^= i;
    for (int v : arr) xorAll ^= v;

    int diffBit = xorAll & (-xorAll);
    int x = 0, y = 0;
    for (int i = 1; i <= n; i++) {
        if (i & diffBit) x ^= i; else y ^= i;
    }
    for (int v : arr) {
        if (v & diffBit) x ^= v; else y ^= v;
    }
    return {x, y};
}`,
      lineMap: { start: 2, "xor-step": 3, "diff-bit": 6, "partition-step": 9, done: 14 },
    },
    python: {
      code: `def find_two_missing(arr, n):
    xor_all = 0
    for i in range(1, n + 1):
        xor_all ^= i
    for v in arr:
        xor_all ^= v

    diff_bit = xor_all & (-xor_all)
    x, y = 0, 0
    for i in range(1, n + 1):
        if i & diff_bit:
            x ^= i
        else:
            y ^= i
    for v in arr:
        if v & diff_bit:
            x ^= v
        else:
            y ^= v
    return x, y`,
      lineMap: { start: 2, "xor-step": 4, "diff-bit": 8, "partition-step": 11, done: 20 },
    },
    java: {
      code: `int[] findTwoMissing(int[] arr, int n) {
    int xorAll = 0;
    for (int i = 1; i <= n; i++) xorAll ^= i;
    for (int v : arr) xorAll ^= v;

    int diffBit = xorAll & (-xorAll);
    int x = 0, y = 0;
    for (int i = 1; i <= n; i++) {
        if ((i & diffBit) != 0) x ^= i; else y ^= i;
    }
    for (int v : arr) {
        if ((v & diffBit) != 0) x ^= v; else y ^= v;
    }
    return new int[]{x, y};
}`,
      lineMap: { start: 2, "xor-step": 3, "diff-bit": 6, "partition-step": 9, done: 14 },
    },
    c: {
      code: `void findTwoMissing(int arr[], int len, int n, int* x, int* y) {
    int xorAll = 0;
    for (int i = 1; i <= n; i++) xorAll ^= i;
    for (int j = 0; j < len; j++) xorAll ^= arr[j];

    int diffBit = xorAll & (-xorAll);
    *x = 0; *y = 0;
    for (int i = 1; i <= n; i++) {
        if (i & diffBit) *x ^= i; else *y ^= i;
    }
    for (int j = 0; j < len; j++) {
        if (arr[j] & diffBit) *x ^= arr[j]; else *y ^= arr[j];
    }
}`,
      lineMap: { start: 2, "xor-step": 3, "diff-bit": 6, "partition-step": 9, done: 14 },
    },
  },
};
