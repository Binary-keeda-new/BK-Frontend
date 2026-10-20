import type { OperationDef } from "@/lib/engine/types";
import type { HeapState, InsertInput, ExtractInput, PeekInput, BuildInput } from "./types";
import { runInsert, runExtract, runPeek, runBuild } from "./engine";
import { insertCode, extractCode, peekCode, buildCode } from "./code";

type AnyInput = InsertInput | ExtractInput | PeekInput | BuildInput;

export const heapOperations: OperationDef<AnyInput, HeapState>[] = [
  {
    id: "insert",
    label: "Insert",
    description: "Add a value at the end of the heap, then bubble it up until the heap property holds.",
    run: (input) => runInsert(input as InsertInput),
    sourceByLanguage: insertCode,
    complexity: { time: { single: "O(log n)" }, space: "O(1)" },
  },
  {
    id: "extract",
    label: "Extract Root",
    description: "Remove the root (min or max), move the last element into its place, then sift down.",
    run: (input) => runExtract(input as ExtractInput),
    sourceByLanguage: extractCode,
    complexity: { time: { single: "O(log n)" }, space: "O(1)" },
  },
  {
    id: "peek",
    label: "Peek",
    description: "Look at the root value without removing it.",
    run: (input) => runPeek(input as PeekInput),
    sourceByLanguage: peekCode,
    complexity: { time: { single: "O(1)" }, space: "O(1)" },
  },
  {
    id: "build",
    label: "Build Heap",
    description: "Turn an arbitrary array into a valid heap by sifting down from the last parent to the root.",
    run: (input) => runBuild(input as BuildInput),
    sourceByLanguage: buildCode,
    complexity: { time: { single: "O(n)" }, space: "O(1) in place" },
  },
];
