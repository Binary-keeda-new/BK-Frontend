import type { ExecutionStep, ExecutionTrace, OperationDef } from "@/lib/engine/types";
import type { PointerState, DeclareInput, DereferenceReadInput, DereferenceWriteInput, PointerAnyInput } from "./types";

export const VARIABLE_ADDRESS = "0x1000";

function step(
  variableValue: number,
  pointerValue: string | null,
  highlightKind: PointerState["highlightKind"],
  tag: string,
  explanation: string,
  readResult: number | null = null,
  isFinal = false
): ExecutionStep<PointerState> {
  return { state: { variableValue, variableAddress: VARIABLE_ADDRESS, pointerValue, highlightKind, readResult }, tag, explanation, isFinal };
}

export function runDeclareAndPoint(input: DeclareInput): ExecutionTrace<PointerState> {
  const steps: ExecutionStep<PointerState>[] = [];
  steps.push(step(input.value, null, "active", "start", `Declaring a variable with value ${input.value}.`));
  steps.push(step(input.value, null, "active", "declare-var", `variable now lives at address ${VARIABLE_ADDRESS} and holds ${input.value}.`));
  steps.push(step(input.value, VARIABLE_ADDRESS, "active", "declare-pointer", `pointer = &variable — pointer now holds the address ${VARIABLE_ADDRESS}, not the value 42 itself.`));
  steps.push(step(input.value, VARIABLE_ADDRESS, "active", "done", "pointer now points to variable. Dereferencing it (*pointer) will read or write variable itself.", null, true));
  return { operationLabel: "Declare & Point", steps };
}

export function runDereferenceRead(input: DereferenceReadInput): ExecutionTrace<PointerState> {
  const steps: ExecutionStep<PointerState>[] = [];
  if (input.pointerValue === null) {
    steps.push(step(input.value, null, "none", "error", "The pointer hasn't been set yet — run 'Declare & Point' first.", null, true));
    return { operationLabel: "Dereference (Read)", steps };
  }
  steps.push(step(input.value, input.pointerValue, "active", "start", "Reading through the pointer: *pointer."));
  steps.push(step(input.value, input.pointerValue, "dereference-read", "follow-pointer", `The pointer holds ${input.pointerValue} — follow it to that address.`));
  steps.push(step(input.value, input.pointerValue, "dereference-read", "read", `At ${input.pointerValue}, the value is ${input.value}. So *pointer = ${input.value}.`, input.value, true));
  return { operationLabel: "Dereference (Read)", steps };
}

export function runDereferenceWrite(input: DereferenceWriteInput): ExecutionTrace<PointerState> {
  const steps: ExecutionStep<PointerState>[] = [];
  if (input.pointerValue === null) {
    steps.push(step(input.value, null, "none", "error", "The pointer hasn't been set yet — run 'Declare & Point' first.", null, true));
    return { operationLabel: "Dereference (Write)", steps };
  }
  steps.push(step(input.value, input.pointerValue, "active", "start", `Writing through the pointer: *pointer = ${input.newValue}.`));
  steps.push(step(input.value, input.pointerValue, "dereference-write", "follow-pointer", `The pointer holds ${input.pointerValue} — follow it to that address.`));
  steps.push(step(input.newValue, input.pointerValue, "dereference-write", "write", `The value at ${input.pointerValue} is overwritten with ${input.newValue}.`));
  steps.push(
    step(input.newValue, input.pointerValue, "dereference-write", "done", `variable itself is now ${input.newValue} — writing through the pointer changed the original variable, because they share the same memory.`, null, true)
  );
  return { operationLabel: "Dereference (Write)", steps };
}

export const declareOperation: OperationDef<PointerAnyInput, PointerState> = {
  id: "declare",
  label: "Declare & Point",
  description: "Declare a variable, then set a pointer to hold its address.",
  run: (input) => runDeclareAndPoint(input as DeclareInput),
  complexity: { time: { single: "O(1)" }, space: "O(1)" },
  sourceByLanguage: {
    cpp: {
      code: `#include <iostream>
using namespace std;

int main() {
    int variable = 42;
    int* pointer = &variable;

    cout << "variable = " << variable << endl;
    cout << "pointer holds address: " << pointer << endl;
    return 0;
}`,
      lineMap: { start: 5, "declare-var": 5, "declare-pointer": 6, done: 8 },
    },
    python: {
      code: `variable = 42
# Python has no pointer syntax — id(variable) returns an implementation-specific
# identity number, not a dereferenceable memory address.

print(f"variable = {variable}")
print(f"id(variable) = {id(variable)}  (NOT a dereferenceable address)")`,
      lineMap: { start: 1, "declare-var": 1, "declare-pointer": 2, done: 6 },
    },
    java: {
      code: `public class Main {
    public static void main(String[] args) {
        int variable = 42;
        // Java has no pointer syntax — there is no equivalent of &variable.
        // System.identityHashCode(variable) is NOT a memory address and cannot be dereferenced.

        System.out.println("variable = " + variable);
        System.out.println("identityHashCode = " + System.identityHashCode(variable) + "  (NOT a dereferenceable address)");
    }
}`,
      lineMap: { start: 3, "declare-var": 3, "declare-pointer": 4, done: 8 },
    },
    c: {
      code: `#include <stdio.h>

int main() {
    int variable = 42;
    int *pointer = &variable;

    printf("variable = %d\\n", variable);
    printf("pointer holds address: %p\\n", (void*)pointer);
    return 0;
}`,
      lineMap: { start: 4, "declare-var": 4, "declare-pointer": 5, done: 7 },
    },
  },
};

export const readOperation: OperationDef<PointerAnyInput, PointerState> = {
  id: "read",
  label: "Dereference (Read)",
  description: "Read the value stored at the address the pointer holds.",
  run: (input) => runDereferenceRead(input as DereferenceReadInput),
  complexity: { time: { single: "O(1)" }, space: "O(1)" },
  sourceByLanguage: {
    cpp: {
      code: `#include <iostream>
using namespace std;

int main() {
    int variable = 42;
    int* pointer = &variable;

    int value = *pointer;
    cout << "value = " << value << endl;
    return 0;
}`,
      lineMap: { start: 8, "follow-pointer": 8, read: 8, done: 9 },
    },
    python: {
      code: `variable = 42
# Python cannot dereference an address — this operation has no real Python equivalent.
value = variable  # simply reading the variable directly
print(f"value = {value}")`,
      lineMap: { start: 2, "follow-pointer": 2, read: 3, done: 4 },
    },
    java: {
      code: `public class Main {
    public static void main(String[] args) {
        int variable = 42;
        // Java cannot dereference an address — this operation has no real Java equivalent.
        int value = variable; // simply reading the variable directly
        System.out.println("value = " + value);
    }
}`,
      lineMap: { start: 4, "follow-pointer": 4, read: 5, done: 6 },
    },
    c: {
      code: `#include <stdio.h>

int main() {
    int variable = 42;
    int *pointer = &variable;

    int value = *pointer;
    printf("value = %d\\n", value);
    return 0;
}`,
      lineMap: { start: 7, "follow-pointer": 7, read: 7, done: 8 },
    },
  },
};

export const writeOperation: OperationDef<PointerAnyInput, PointerState> = {
  id: "write",
  label: "Dereference (Write)",
  description: "Write a new value through the pointer — this changes the original variable, since they share memory.",
  run: (input) => runDereferenceWrite(input as DereferenceWriteInput),
  complexity: { time: { single: "O(1)" }, space: "O(1)" },
  sourceByLanguage: {
    cpp: {
      code: `#include <iostream>
using namespace std;

int main() {
    int variable = 42;
    int* pointer = &variable;

    *pointer = 100;
    cout << "variable = " << variable << endl;
    return 0;
}`,
      lineMap: { start: 8, "follow-pointer": 8, write: 8, done: 9 },
    },
    python: {
      code: `variable = 42
# Python cannot write through an address — this operation has no real Python equivalent.
variable = 100  # simply assigning the variable directly
print(f"variable = {variable}")`,
      lineMap: { start: 2, "follow-pointer": 2, write: 3, done: 4 },
    },
    java: {
      code: `public class Main {
    public static void main(String[] args) {
        int variable = 42;
        // Java cannot write through an address — this operation has no real Java equivalent.
        variable = 100; // simply assigning the variable directly
        System.out.println("variable = " + variable);
    }
}`,
      lineMap: { start: 4, "follow-pointer": 4, write: 5, done: 6 },
    },
    c: {
      code: `#include <stdio.h>

int main() {
    int variable = 42;
    int *pointer = &variable;

    *pointer = 100;
    printf("variable = %d\\n", variable);
    return 0;
}`,
      lineMap: { start: 7, "follow-pointer": 7, write: 7, done: 8 },
    },
  },
};
