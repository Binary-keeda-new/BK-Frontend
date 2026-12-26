import type { ExecutionStep, ExecutionTrace, OperationDef } from "@/lib/engine/types";
import type { RecursionState, RecursionInput, StackFrame } from "./types";

export function runFactorial(input: RecursionInput): ExecutionTrace<RecursionState> {
  const { n } = input;
  const steps: ExecutionStep<RecursionState>[] = [];
  const stack: StackFrame[] = [];
  let nextId = 1;

  function snapshot(tag: string, explanation: string, phase: RecursionState["phase"], highlightId: number | null, isFinal = false) {
    steps.push({
      state: { callStack: stack.map((f) => ({ ...f })), highlightId, phase },
      tag,
      explanation,
      isFinal,
    });
  }

  if (n < 0) {
    steps.push({ state: { callStack: [], highlightId: null, phase: "calling" }, tag: "error", explanation: "Factorial is undefined for negative numbers.", isFinal: true });
    return { operationLabel: "factorial(n)", steps };
  }

  snapshot("start", `Computing factorial(${n}).`, "calling", null);

  let k = n;
  while (true) {
    const id = nextId++;
    stack.push({ id, n: k, result: null });
    if (k <= 1) {
      stack[stack.length - 1] = { ...stack[stack.length - 1], result: 1 };
      snapshot("base-case", `Base case: factorial(${k}) = 1. No further recursive call needed.`, "base-case", id);
      break;
    }
    snapshot("call", `factorial(${k}) calls factorial(${k - 1}) — a new stack frame is pushed.`, "calling", id);
    k--;
  }

  for (let i = stack.length - 2; i >= 0; i--) {
    const childResult = stack[i + 1].result as number;
    const newResult = stack[i].n * childResult;
    stack[i] = { ...stack[i], result: newResult };
    const frameId = stack[i].id;
    const explanation = `factorial(${stack[i].n}) = ${stack[i].n} × factorial(${stack[i].n - 1}) = ${stack[i].n} × ${childResult} = ${newResult}. The returned frame pops off the stack.`;
    stack.splice(i + 1, 1);
    snapshot("return", explanation, "returning", frameId);
  }

  const finalResult = stack[0]?.result ?? 1;
  stack.pop();
  snapshot("done", `factorial(${n}) = ${finalResult}. The call stack is empty — every call has returned.`, "returning", null, true);

  return { operationLabel: "factorial(n)", steps };
}

export const recursionOperation: OperationDef<RecursionInput, RecursionState> = {
  id: "factorial",
  label: "factorial(n)",
  description:
    "factorial(n) calls factorial(n-1), which calls factorial(n-2), and so on until the base case factorial(1) = 1. Each call waits on the stack for its recursive call to return before it can compute its own result.",
  run: runFactorial,
  complexity: {
    time: { single: "O(n) — one call per decrement" },
    space: "O(n) — one stack frame per call, all alive at once at the deepest point",
    notes: ["An equivalent loop computes the same result in O(n) time but only O(1) space — no stack frames to keep alive."],
  },
  sourceByLanguage: {
    cpp: {
      code: `#include <iostream>
using namespace std;

int factorial(int n);

int main() {
    int n = 5;
    cout << factorial(n) << endl;
    return 0;
}

int factorial(int n) {
    if (n <= 1) {
        return 1;
    }
    return n * factorial(n - 1);
}`,
      lineMap: { start: 6, "base-case": 14, call: 16, return: 16 },
    },
    python: {
      code: `def factorial(n):
    if n <= 1:
        return 1
    return n * factorial(n - 1)`,
      lineMap: { start: 1, "base-case": 3, call: 4, return: 4 },
    },
    java: {
      code: `public class Main {
    public static void main(String[] args) {
        int n = 5;
        System.out.println(factorial(n));
    }

    static int factorial(int n) {
        if (n <= 1) {
            return 1;
        }
        return n * factorial(n - 1);
    }
}`,
      lineMap: { start: 2, "base-case": 9, call: 11, return: 11 },
    },
    c: {
      code: `#include <stdio.h>

int factorial(int n);

int main() {
    int n = 5;
    printf("%d\\n", factorial(n));
    return 0;
}

int factorial(int n) {
    if (n <= 1) {
        return 1;
    }
    return n * factorial(n - 1);
}`,
      lineMap: { start: 5, "base-case": 13, call: 15, return: 15 },
    },
  },
};
