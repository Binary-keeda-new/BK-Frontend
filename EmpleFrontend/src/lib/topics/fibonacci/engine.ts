import type { ExecutionStep, ExecutionTrace, OperationDef } from "@/lib/engine/types";
import type { FibonacciState, FibonacciInput } from "./types";

function step(
  sequence: number[],
  newIndex: number | null,
  sourceIndices: [number, number] | null,
  tag: string,
  explanation: string,
  isFinal = false
): ExecutionStep<FibonacciState> {
  return { state: { sequence: [...sequence], newIndex, sourceIndices }, tag, explanation, isFinal };
}

export function runFibonacci(input: FibonacciInput): ExecutionTrace<FibonacciState> {
  const { n } = input;
  const steps: ExecutionStep<FibonacciState>[] = [];

  if (n < 1) {
    steps.push(step([], null, null, "error", "Enter at least 1 term.", true));
    return { operationLabel: "Build Sequence", steps };
  }

  if (n === 1) {
    steps.push(step([0], 0, null, "start", "Starting the Fibonacci sequence with its first conventional term: 0."));
    steps.push(step([0], null, null, "done", "Sequence: [0]. Only one term was requested.", true));
    return { operationLabel: "Build Sequence", steps };
  }

  const sequence = [0, 1];
  steps.push(step(sequence, 1, null, "start", "Seed the sequence with the first two conventional terms: 0 and 1."));

  for (let i = 2; i < n; i++) {
    const next = sequence[i - 1] + sequence[i - 2];
    sequence.push(next);
    steps.push(
      step(sequence, i, [i - 2, i - 1], "extend", `sequence[${i}] = sequence[${i - 1}] + sequence[${i - 2}] = ${sequence[i - 1]} + ${sequence[i - 2]} = ${next}.`)
    );
  }

  steps.push(step(sequence, null, null, "done", `Sequence complete: [${sequence.join(", ")}].`, true));
  return { operationLabel: "Build Sequence", steps };
}

export const fibonacciOperation: OperationDef<FibonacciInput, FibonacciState> = {
  id: "build-sequence",
  label: "Build Sequence",
  description:
    "Build the Fibonacci sequence one term at a time: starting from 0 and 1, every later term is the sum of the two terms before it.",
  run: runFibonacci,
  complexity: {
    time: { single: "O(n)" },
    space: "O(n) to store the full sequence (an O(1)-space variant exists if you only need the last two values, not the whole list)",
  },
  sourceByLanguage: {
    cpp: {
      code: `vector<int> fibonacci(int n) {
    vector<int> sequence = {0, 1};
    for (int i = 2; i < n; i++) {
        sequence.push_back(sequence[i - 1] + sequence[i - 2]);
    }
    return sequence;
}`,
      lineMap: { start: 2, extend: 4, done: 6 },
    },
    python: {
      code: `def fibonacci(n):
    sequence = [0, 1]
    for i in range(2, n):
        sequence.append(sequence[i - 1] + sequence[i - 2])
    return sequence`,
      lineMap: { start: 2, extend: 4, done: 5 },
    },
    java: {
      code: `int[] fibonacci(int n) {
    int[] sequence = new int[n];
    sequence[0] = 0;
    sequence[1] = 1;
    for (int i = 2; i < n; i++) {
        sequence[i] = sequence[i - 1] + sequence[i - 2];
    }
    return sequence;
}`,
      lineMap: { start: 4, extend: 6, done: 8 },
    },
    c: {
      code: `void fibonacci(int n, int* sequence) {
    sequence[0] = 0;
    sequence[1] = 1;
    for (int i = 2; i < n; i++) {
        sequence[i] = sequence[i - 1] + sequence[i - 2];
    }
}`,
      lineMap: { start: 3, extend: 5, done: 7 },
    },
  },
};
