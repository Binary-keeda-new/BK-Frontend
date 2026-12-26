import type { ExecutionStep, ExecutionTrace, Language, OperationDef } from "@/lib/engine/types";
import type { HelloWorldState } from "./types";

function step(output: string[], tag: string, explanation: string, isFinal = false): ExecutionStep<HelloWorldState> {
  return { state: { output: [...output] }, tag, explanation, isFinal };
}

export function runHelloWorld(language: Language): ExecutionTrace<HelloWorldState> {
  const steps: ExecutionStep<HelloWorldState>[] = [];
  if (language === "python") {
    // Python has no separate entry point or closing line — the whole program
    // is this one statement, so start/print/done all collapse into a single step.
    steps.push(
      step(
        ["Hello, World!"],
        "print",
        "Python has no entry point boilerplate — execution starts at the top of the file and this line both prints \"Hello, World!\" and ends the program.",
        true
      )
    );
    return { operationLabel: "Run", steps };
  }
  steps.push(step([], "start", "The program starts executing from its entry point — main() in C/C++/Java."));
  steps.push(step(["Hello, World!"], "print", "The print statement writes the text \"Hello, World!\" to standard output (the console)."));
  steps.push(step(["Hello, World!"], "done", "The program ends. That's the entire program — one statement, one line of output.", true));
  return { operationLabel: "Run", steps };
}

export const helloWorldOperation: OperationDef<Language, HelloWorldState> = {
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
      lineMap: { print: 1 },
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
