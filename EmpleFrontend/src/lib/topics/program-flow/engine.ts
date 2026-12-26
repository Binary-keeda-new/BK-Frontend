import type { ExecutionStep, ExecutionTrace, OperationDef } from "@/lib/engine/types";
import type { ProgramFlowState, ProgramFlowVariable } from "./types";

function step(
  output: string[],
  variables: ProgramFlowVariable[],
  activeVar: string | null,
  tag: string,
  explanation: string,
  isFinal = false
): ExecutionStep<ProgramFlowState> {
  return { state: { output: [...output], variables: [...variables], activeVar }, tag, explanation, isFinal };
}

export function runProgramFlow(): ExecutionTrace<ProgramFlowState> {
  const steps: ExecutionStep<ProgramFlowState>[] = [];
  const vars: ProgramFlowVariable[] = [];

  steps.push(step([], [], null, "start", "Execution begins at the first statement. Programs run top to bottom, one statement at a time, unless a loop or branch redirects it."));

  vars.push({ name: "a", value: 5 });
  steps.push(step([], vars, "a", "declare-a", "Statement 1: declare a and assign it 5."));

  vars.push({ name: "b", value: 3 });
  steps.push(step([], vars, "b", "declare-b", "Statement 2: declare b and assign it 3."));

  vars.push({ name: "c", value: vars[0].value + vars[1].value });
  steps.push(step([], vars, "c", "compute-c", `Statement 3: compute c = a + b = ${vars[0].value} + ${vars[1].value} = ${vars[2].value}.`));

  const output = [String(vars[2].value)];
  steps.push(step(output, vars, null, "print", `Statement 4: print c, which writes "${vars[2].value}" to the console.`));

  steps.push(step(output, vars, null, "done", "Execution reaches the end of the program and it exits. Four statements, each running exactly once, in the order they were written.", true));

  return { operationLabel: "Run", steps };
}

export const programFlowOperation: OperationDef<void, ProgramFlowState> = {
  id: "run",
  label: "Run",
  description: "Four statements, executed strictly in order: declare a, declare b, compute c = a + b, then print c.",
  run: runProgramFlow,
  complexity: { time: { single: "O(1) — a fixed number of statements" }, space: "O(1)" },
  sourceByLanguage: {
    cpp: {
      code: `#include <iostream>
using namespace std;

int main() {
    int a = 5;
    int b = 3;
    int c = a + b;
    cout << c << endl;
    return 0;
}`,
      lineMap: { start: 4, "declare-a": 5, "declare-b": 6, "compute-c": 7, print: 8, done: 9 },
    },
    python: {
      code: `a = 5
b = 3
c = a + b
print(c)`,
      lineMap: { start: 1, "declare-a": 1, "declare-b": 2, "compute-c": 3, print: 4, done: 4 },
    },
    java: {
      code: `public class Main {
    public static void main(String[] args) {
        int a = 5;
        int b = 3;
        int c = a + b;
        System.out.println(c);
    }
}`,
      lineMap: { start: 2, "declare-a": 3, "declare-b": 4, "compute-c": 5, print: 6, done: 7 },
    },
    c: {
      code: `#include <stdio.h>

int main() {
    int a = 5;
    int b = 3;
    int c = a + b;
    printf("%d\\n", c);
    return 0;
}`,
      lineMap: { start: 3, "declare-a": 4, "declare-b": 5, "compute-c": 6, print: 7, done: 8 },
    },
  },
};
