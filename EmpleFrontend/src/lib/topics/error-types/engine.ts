import type { ExecutionStep, ExecutionTrace, OperationDef } from "@/lib/engine/types";
import type { ErrorExampleState, ErrorKind } from "./types";
import { syntaxErrorCode, runtimeErrorCode, logicalErrorCode } from "./code";

function step(
  errorKind: ErrorKind,
  revealedOutputLines: string[],
  tag: string,
  explanation: string,
  isErrorState = false,
  isFinal = false
): ExecutionStep<ErrorExampleState> {
  return { state: { errorKind, revealedOutputLines: [...revealedOutputLines], isErrorState }, tag, explanation, isFinal };
}

// The generic conceptual steps (what's happening and why) stay the same
// regardless of language — but the actual simulated terminal text IS
// language-specific (a Python traceback looks nothing like a Java
// exception). That per-language text lives in ERROR_OUTPUT_BY_LANGUAGE in
// code.ts and is appended by the page once the final step is reached,
// keeping this trace itself language-independent like every other topic.

export function runSyntaxError(): ExecutionTrace<ErrorExampleState> {
  const steps: ExecutionStep<ErrorExampleState>[] = [];
  steps.push(step("syntax", [], "start", "Here's a function with a mistake in its grammar — a missing semicolon (or, in Python, a missing colon)."));
  steps.push(step("syntax", [], "compile-attempt", "Before the program can run at all, the compiler (C/C++/Java) or the interpreter's parser (Python) scans the entire file to check it's grammatically valid."));
  steps.push(
    step(
      "syntax",
      [],
      "error",
      "The grammar check fails. The program NEVER RUNS — not even the first line executes. This is the easiest error category to fix: the compiler/parser tells you exactly which line and what it expected.",
      true,
      true
    )
  );
  return { operationLabel: "Syntax Error", steps };
}

export function runRuntimeError(): ExecutionTrace<ErrorExampleState> {
  const steps: ExecutionStep<ErrorExampleState>[] = [];
  steps.push(step("runtime", [], "start", "This program looks completely valid — it compiles/parses fine. The bug only shows up once a specific line actually executes: dividing by zero."));
  steps.push(step("runtime", ["Starting calculation..."], "execute", "Execution begins normally. The first print statement runs and produces output, just like a correct program would."));
  steps.push(
    step(
      "runtime",
      [],
      "crash",
      "The program crashes partway through, the moment it reaches `a / b` with b = 0. Everything before that line ran fine — the bug only manifests for this specific input (b = 0), which is why runtime errors can hide until the right conditions trigger them.",
      true,
      true
    )
  );
  return { operationLabel: "Runtime Error", steps };
}

export function runLogicalError(): ExecutionTrace<ErrorExampleState> {
  const steps: ExecutionStep<ErrorExampleState>[] = [];
  steps.push(step("logical", [], "start", "isEven(n) is supposed to return true when n is even. Its condition is backwards: it checks `n % 2 == 1` (odd) instead of `n % 2 == 0` (even)."));
  steps.push(step("logical", [], "execute", "The program compiles and runs with no error at all — the mistake is purely in the logic, not the grammar or the machine's ability to execute it."));
  steps.push(
    step(
      "logical",
      [],
      "wrong-result",
      "The program finishes successfully and prints a confident, error-free answer — which happens to be wrong (4 is even, so this should say true). Nothing crashed and nothing warned you. The only way to catch this is to already know the correct answer and compare — which is exactly what tests are for.",
      false,
      true
    )
  );
  return { operationLabel: "Logical Error", steps };
}

export const syntaxErrorOperation: OperationDef<void, ErrorExampleState> = {
  id: "syntax-error",
  label: "Syntax Error",
  description: "Code that breaks the language's grammar. Caught before the program ever runs.",
  run: runSyntaxError,
  sourceByLanguage: syntaxErrorCode,
  complexity: { time: { single: "N/A — this topic is conceptual, not algorithmic" }, space: "N/A" },
};

export const runtimeErrorOperation: OperationDef<void, ErrorExampleState> = {
  id: "runtime-error",
  label: "Runtime Error",
  description: "Grammatically valid code that fails partway through execution — here, division by zero.",
  run: runRuntimeError,
  sourceByLanguage: runtimeErrorCode,
  complexity: { time: { single: "N/A — this topic is conceptual, not algorithmic" }, space: "N/A" },
};

export const logicalErrorOperation: OperationDef<void, ErrorExampleState> = {
  id: "logical-error",
  label: "Logical Error",
  description: "Code that runs successfully and produces no error — but computes the wrong answer.",
  run: runLogicalError,
  sourceByLanguage: logicalErrorCode,
  complexity: { time: { single: "N/A — this topic is conceptual, not algorithmic" }, space: "N/A" },
};

export const errorTypeOperations = [syntaxErrorOperation, runtimeErrorOperation, logicalErrorOperation];
