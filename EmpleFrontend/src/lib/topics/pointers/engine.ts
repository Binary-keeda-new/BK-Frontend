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
      code: `int variable = 42;
int* pointer = &variable;`,
      lineMap: { start: 1, "declare-var": 1, "declare-pointer": 2, done: 2 },
    },
    python: {
      code: `variable = 42
# Python has no pointer syntax — id(variable) returns an implementation-specific
# identity number, not a dereferenceable memory address.`,
      lineMap: { start: 1, "declare-var": 1, "declare-pointer": 2, done: 3 },
    },
    java: {
      code: `int variable = 42;
// Java has no pointer syntax — there is no equivalent of &variable.
// System.identityHashCode(variable) is NOT a memory address and cannot be dereferenced.`,
      lineMap: { start: 1, "declare-var": 1, "declare-pointer": 2, done: 3 },
    },
    c: {
      code: `int variable = 42;
int* pointer = &variable;`,
      lineMap: { start: 1, "declare-var": 1, "declare-pointer": 2, done: 2 },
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
      code: `int value = *pointer;
cout << value << endl;`,
      lineMap: { start: 1, "follow-pointer": 1, read: 1, done: 2 },
    },
    python: {
      code: `# Python cannot dereference an address — this operation has no real Python equivalent.
value = variable  # simply reading the variable directly`,
      lineMap: { start: 2, "follow-pointer": 1, read: 2, done: 2 },
    },
    java: {
      code: `// Java cannot dereference an address — this operation has no real Java equivalent.
int value = variable; // simply reading the variable directly`,
      lineMap: { start: 2, "follow-pointer": 1, read: 2, done: 2 },
    },
    c: {
      code: `int value = *pointer;
printf("%d\\n", value);`,
      lineMap: { start: 1, "follow-pointer": 1, read: 1, done: 2 },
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
      code: `*pointer = 100;`,
      lineMap: { start: 1, "follow-pointer": 1, write: 1, done: 1 },
    },
    python: {
      code: `# Python cannot write through an address — this operation has no real Python equivalent.
variable = 100  # simply assigning the variable directly`,
      lineMap: { start: 2, "follow-pointer": 1, write: 2, done: 2 },
    },
    java: {
      code: `// Java cannot write through an address — this operation has no real Java equivalent.
variable = 100; // simply assigning the variable directly`,
      lineMap: { start: 2, "follow-pointer": 1, write: 2, done: 2 },
    },
    c: {
      code: `*pointer = 100;`,
      lineMap: { start: 1, "follow-pointer": 1, write: 1, done: 1 },
    },
  },
};
