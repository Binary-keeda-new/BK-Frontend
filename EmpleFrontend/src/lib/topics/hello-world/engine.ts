import type { ExecutionStep, ExecutionTrace, OperationDef } from "@/lib/engine/types";
import type { HelloWorldState } from "./types";

function step(output: string[], tag: string, explanation: string, isFinal = false): ExecutionStep<HelloWorldState> {
  return { state: { output: [...output] }, tag, explanation, isFinal };
}

export function runHelloWorld(): ExecutionTrace<HelloWorldState> {
  const steps: ExecutionStep<HelloWorldState>[] = [];
  steps.push(step([], "start", "The program starts executing from its entry point — main() in C/C++/Java, or simply the top of the file in Python."));
  steps.push(step(["Hello, World!"], "print", "The print statement writes the text \"Hello, World!\" to standard output (the console)."));
  steps.push(step(["Hello, World!"], "done", "The program ends. That's the entire program — one statement, one line of output.", true));
  return { operationLabel: "Run", steps };
}

export const helloWorldOperation: OperationDef<void, HelloWorldState> = {
  id: "run",
  label: "Run",
  description: "Every language's simplest possible program: print a greeting to the console and exit.",
  run: runHelloWorld,
  complexity: {
    time: { single: "O(1)" },
    space: "O(1)",
  },
  sourceByLanguage: {
    cpp: {
      code: `#include <iostream>
using namespace std;

int main() {
    cout << "Hello, World!" << endl;
    return 0;
}`,
      lineMap: { start: 4, print: 5, done: 6 },
    },
    python: {
      code: `print("Hello, World!")`,
      lineMap: { start: 1, print: 1, done: 1 },
    },
    java: {
      code: `public class Main {
    public static void main(String[] args) {
        System.out.println("Hello, World!");
    }
}`,
      lineMap: { start: 2, print: 3, done: 4 },
    },
    c: {
      code: `#include <stdio.h>

int main() {
    printf("Hello, World!\\n");
    return 0;
}`,
      lineMap: { start: 3, print: 4, done: 5 },
    },
  },
};
