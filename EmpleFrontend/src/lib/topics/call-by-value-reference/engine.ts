import type { ExecutionStep, ExecutionTrace, OperationDef } from "@/lib/engine/types";
import type { CallByState, CallByMode } from "./types";

function step(
  callerValue: number,
  calleeValue: number | null,
  mode: CallByMode,
  linked: boolean,
  highlightKind: CallByState["highlightKind"],
  tag: string,
  explanation: string,
  isFinal = false
): ExecutionStep<CallByState> {
  return { state: { callerValue, calleeValue, mode, linked, highlightKind }, tag, explanation, isFinal };
}

function runCallBy(mode: CallByMode): ExecutionTrace<CallByState> {
  const steps: ExecutionStep<CallByState>[] = [];
  let callerValue = 10;

  steps.push(step(callerValue, null, mode, false, "active", "start", `The caller has a variable x = ${callerValue}.`));
  steps.push(
    step(
      callerValue,
      null,
      mode,
      false,
      "active",
      "call",
      `Calling modify(x) — x is passed ${mode === "value" ? "by value" : "by reference"}.`
    )
  );

  let calleeValue = callerValue;
  const linked = mode === "reference";

  if (mode === "value") {
    steps.push(
      step(callerValue, calleeValue, mode, linked, "active", "copy", `The function receives its own independent copy of x (also ${calleeValue}). Caller's x and the function's x now live in separate memory.`)
    );
  } else {
    steps.push(
      step(callerValue, calleeValue, mode, linked, "linked", "link", "The function receives a reference to the SAME memory as the caller's x. There is only one x, shared.")
    );
  }

  calleeValue += 5;
  if (mode === "reference") callerValue = calleeValue;

  steps.push(step(callerValue, calleeValue, mode, linked, "modified", "modify", `Inside the function: x += 5, making the function's x equal to ${calleeValue}.`));
  steps.push(step(callerValue, calleeValue, mode, linked, mode === "value" ? "active" : "modified", "return", "The function returns control to the caller."));

  const finalExplanation =
    mode === "value"
      ? `Because this was a copy, the caller's x is still ${callerValue}. The modification inside the function never touched it.`
      : `Because this was a reference, the caller's x is now ${callerValue} too — modifying the parameter modified the original.`;

  steps.push(step(callerValue, calleeValue, mode, linked, mode === "value" ? "active" : "modified", "done", finalExplanation, true));

  return { operationLabel: mode === "value" ? "Call by Value" : "Call by Reference", steps };
}

export const callByValueOperation: OperationDef<void, CallByState> = {
  id: "value",
  label: "Call by Value",
  description: "The function receives a copy of the variable. Changing the copy never affects the original.",
  run: () => runCallBy("value"),
  complexity: { time: { single: "O(1)" }, space: "O(1) extra for the copy (O(size of the value) in general)" },
  sourceByLanguage: {
    cpp: {
      code: `void modifyByValue(int x);

int main() {
    int x = 10;
    modifyByValue(x);
    // x is still 10 here
    return 0;
}

void modifyByValue(int x) {
    x += 5;
}`,
      lineMap: { start: 3, call: 5, done: 6, copy: 10, modify: 11, return: 12 },
    },
    python: {
      code: `def modify_by_value(x):
    x += 5

x = 10
modify_by_value(x)
# x is still 10 here — rebinding the parameter never affects the caller`,
      lineMap: { start: 4, call: 5, copy: 1, modify: 2, return: 2, done: 6 },
    },
    java: {
      code: `public class Main {
    public static void main(String[] args) {
        int x = 10;
        modifyByValue(x);
        // x is still 10 here — Java has no pass-by-reference for primitives
    }

    static void modifyByValue(int x) {
        x += 5;
    }
}`,
      lineMap: { start: 2, call: 4, done: 5, copy: 8, modify: 9, return: 10 },
    },
    c: {
      code: `void modifyByValue(int x);

int main() {
    int x = 10;
    modifyByValue(x);
    // x is still 10 here
    return 0;
}

void modifyByValue(int x) {
    x += 5;
}`,
      lineMap: { start: 3, call: 5, done: 6, copy: 10, modify: 11, return: 12 },
    },
  },
};

export const callByReferenceOperation: OperationDef<void, CallByState> = {
  id: "reference",
  label: "Call by Reference",
  description:
    "The function receives access to the SAME memory as the caller's variable. Changing it through the parameter changes the original too.",
  run: () => runCallBy("reference"),
  complexity: { time: { single: "O(1)" }, space: "O(1) — no copy is made" },
  sourceByLanguage: {
    cpp: {
      code: `void modifyByReference(int& x);

int main() {
    int x = 10;
    modifyByReference(x);
    // x is now 15 here
    return 0;
}

void modifyByReference(int& x) {
    x += 5;
}`,
      lineMap: { start: 3, call: 5, done: 6, link: 10, modify: 11, return: 12 },
    },
    python: {
      code: `# Python ints are immutable, so a plain int can never be mutated through a
# function call — the closest honest analog is wrapping it in a mutable list.
def modify_via_wrapper(x):
    x[0] += 5

x = [10]
modify_via_wrapper(x)
# x[0] is now 15 — the list itself (the "box") was shared, not the int inside it`,
      lineMap: { start: 6, call: 7, link: 3, modify: 4, return: 4, done: 8 },
    },
    java: {
      code: `public class Main {
    public static void main(String[] args) {
        int[] x = {10};
        modifyViaWrapper(x);
        // x[0] is now 15
    }

    // Java is always call-by-value — for a primitive int there is no way to let a
    // function mutate the caller's variable. Wrapping it in a one-element array
    // simulates reference semantics, because the array REFERENCE itself is shared.
    static void modifyViaWrapper(int[] x) {
        x[0] += 5;
    }
}`,
      lineMap: { start: 2, call: 4, done: 5, link: 11, modify: 12, return: 13 },
    },
    c: {
      code: `void modifyByPointer(int* x);

int main() {
    int x = 10;
    modifyByPointer(&x);
    // x is now 15 here
    return 0;
}

void modifyByPointer(int* x) {
    *x += 5;
}`,
      lineMap: { start: 3, call: 5, done: 6, link: 10, modify: 11, return: 12 },
    },
  },
};
