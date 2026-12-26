import type { ExecutionStep, ExecutionTrace, OperationDef } from "@/lib/engine/types";
import type { IterativeFactorialState, FactorialInput } from "./types";

function step(n: number, i: number | null, result: number, tag: string, explanation: string, isFinal = false): ExecutionStep<IterativeFactorialState> {
  return { state: { n, i, result }, tag, explanation, isFinal };
}

export function runIterativeFactorial(input: FactorialInput): ExecutionTrace<IterativeFactorialState> {
  const { n } = input;
  const steps: ExecutionStep<IterativeFactorialState>[] = [];

  if (n < 0) {
    steps.push(step(n, null, 1, "error", "Factorial is undefined for negative numbers.", true));
    return { operationLabel: "Iterative", steps };
  }

  steps.push(step(n, null, 1, "start", "Starting with result = 1."));

  let result = 1;
  for (let i = 1; i <= n; i++) {
    result *= i;
    steps.push(step(n, i, result, "multiply", `i = ${i}: result = result × ${i} = ${result}.`));
  }

  steps.push(
    step(n, null, result, "done", `Loop finished. factorial(${n}) = ${result} — the same answer as the recursive version, but computed with O(1) extra space instead of O(n) stack frames.`, true)
  );

  return { operationLabel: "Iterative", steps };
}

export const iterativeFactorialOperation: OperationDef<FactorialInput, IterativeFactorialState> = {
  id: "iterative",
  label: "Iterative",
  description: "A for-loop multiplies result by every integer from 1 to n. No call stack, no recursion — just one variable updated n times.",
  run: runIterativeFactorial,
  complexity: {
    time: { single: "O(n)" },
    space: "O(1) — a fixed number of variables, regardless of n",
    notes: ["Same time complexity as the recursive version, but constant space instead of O(n) — no stack frames to keep alive."],
  },
  sourceByLanguage: {
    cpp: {
      code: `#include <iostream>
using namespace std;

int factorialIterative(int n);

int main() {
    int n = 5;
    cout << factorialIterative(n) << endl;
    return 0;
}

int factorialIterative(int n) {
    int result = 1;
    for (int i = 1; i <= n; i++) {
        result *= i;
    }
    return result;
}`,
      lineMap: { start: 6, multiply: 15, done: 17 },
    },
    python: {
      code: `def factorial_iterative(n):
    result = 1
    for i in range(1, n + 1):
        result *= i
    return result`,
      lineMap: { start: 2, multiply: 4, done: 5 },
    },
    java: {
      code: `public class Main {
    public static void main(String[] args) {
        int n = 5;
        System.out.println(factorialIterative(n));
    }

    static int factorialIterative(int n) {
        int result = 1;
        for (int i = 1; i <= n; i++) {
            result *= i;
        }
        return result;
    }
}`,
      lineMap: { start: 2, multiply: 10, done: 12 },
    },
    c: {
      code: `#include <stdio.h>

int factorialIterative(int n);

int main() {
    int n = 5;
    printf("%d\\n", factorialIterative(n));
    return 0;
}

int factorialIterative(int n) {
    int result = 1;
    for (int i = 1; i <= n; i++) {
        result *= i;
    }
    return result;
}`,
      lineMap: { start: 5, multiply: 14, done: 16 },
    },
  },
};
