import type { ExecutionStep, ExecutionTrace, OperationDef } from "@/lib/engine/types";
import type { OddNumbersState, OddNumbersInput } from "./types";

function step(
  start: number,
  end: number,
  current: number | null,
  isOdd: boolean | null,
  printed: number[],
  tag: string,
  explanation: string,
  isFinal = false
): ExecutionStep<OddNumbersState> {
  return { state: { start, end, current, isOdd, printed: [...printed] }, tag, explanation, isFinal };
}

export function runFindOdds(input: OddNumbersInput): ExecutionTrace<OddNumbersState> {
  const { start, end } = input;
  const steps: ExecutionStep<OddNumbersState>[] = [];

  if (start > end) {
    steps.push(step(start, end, null, null, [], "error", `Start (${start}) must be less than or equal to end (${end}).`, true));
    return { operationLabel: "Find Odd Numbers", steps };
  }

  steps.push(step(start, end, null, null, [], "start", `Looping from ${start} to ${end}, checking each number for oddness.`));

  const printed: number[] = [];
  for (let n = start; n <= end; n++) {
    const isOdd = n % 2 !== 0;
    steps.push(
      step(start, end, n, isOdd, printed, "check", `Checking ${n}: ${n} % 2 ${isOdd ? "!= 0 — it's odd." : "== 0 — it's even."}`)
    );
    if (isOdd) {
      printed.push(n);
      steps.push(step(start, end, n, isOdd, printed, "print", `${n} is odd — print it.`));
    }
  }

  steps.push(
    step(start, end, null, null, printed, "done", `Loop finished. Odd numbers found: [${printed.join(", ")}]${printed.length === 0 ? " (none)" : ""}.`, true)
  );

  return { operationLabel: "Find Odd Numbers", steps };
}

export const oddNumbersOperation: OperationDef<OddNumbersInput, OddNumbersState> = {
  id: "find-odds",
  label: "Find Odd Numbers",
  description: "Loop through every number from start to end, checking each with n % 2 to decide whether to print it.",
  run: runFindOdds,
  complexity: {
    time: { single: "O(n) — one check per number in the range" },
    space: "O(k) to store the k odd numbers found, O(1) if only printing",
  },
  sourceByLanguage: {
    cpp: {
      code: `void printOddNumbers(int start, int end) {
    for (int n = start; n <= end; n++) {
        if (n % 2 != 0) {
            cout << n << " ";
        }
    }
}`,
      lineMap: { start: 1, check: 3, print: 4, done: 7 },
    },
    python: {
      code: `def print_odd_numbers(start, end):
    for n in range(start, end + 1):
        if n % 2 != 0:
            print(n, end=" ")`,
      lineMap: { start: 1, check: 3, print: 4, done: 4 },
    },
    java: {
      code: `void printOddNumbers(int start, int end) {
    for (int n = start; n <= end; n++) {
        if (n % 2 != 0) {
            System.out.print(n + " ");
        }
    }
}`,
      lineMap: { start: 1, check: 3, print: 4, done: 7 },
    },
    c: {
      code: `void printOddNumbers(int start, int end) {
    for (int n = start; n <= end; n++) {
        if (n % 2 != 0) {
            printf("%d ", n);
        }
    }
}`,
      lineMap: { start: 1, check: 3, print: 4, done: 7 },
    },
  },
};
