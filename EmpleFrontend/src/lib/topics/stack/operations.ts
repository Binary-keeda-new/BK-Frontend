import type { OperationDef } from "@/lib/engine/types";
import type { StackState, PushInput, StackOnlyInput } from "./types";
import { runPush, runPop, runPeek, runIsEmpty } from "./engine";
import { pushCode, popCode, peekCode, isEmptyCode } from "./code";

export const stackOperations: OperationDef<PushInput | StackOnlyInput, StackState>[] = [
  {
    id: "push",
    label: "Push",
    description: "Add a new value onto the top of the stack.",
    run: (input) => runPush(input as PushInput),
    sourceByLanguage: pushCode,
    complexity: { time: { single: "O(1)" }, space: "O(1)" },
  },
  {
    id: "pop",
    label: "Pop",
    description: "Remove and return the value at the top of the stack.",
    run: (input) => runPop(input as StackOnlyInput),
    sourceByLanguage: popCode,
    complexity: { time: { single: "O(1)" }, space: "O(1)" },
  },
  {
    id: "peek",
    label: "Peek / Top",
    description: "Look at the top value without removing it.",
    run: (input) => runPeek(input as StackOnlyInput),
    sourceByLanguage: peekCode,
    complexity: { time: { single: "O(1)" }, space: "O(1)" },
  },
  {
    id: "is-empty",
    label: "Is Empty?",
    description: "Check whether the stack currently has any elements.",
    run: (input) => runIsEmpty(input as StackOnlyInput),
    sourceByLanguage: isEmptyCode,
    complexity: { time: { single: "O(1)" }, space: "O(1)" },
  },
];
