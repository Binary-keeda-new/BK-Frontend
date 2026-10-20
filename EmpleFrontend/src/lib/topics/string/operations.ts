import type { OperationDef } from "@/lib/engine/types";
import type { StringState, AccessInput, InsertInput, UpdateInput, DeleteInput } from "./types";
import { runAccess, runInsert, runUpdate, runDelete } from "./engine";
import { accessCode, insertCode, updateCode, deleteCode } from "./code";

type AnyInput = AccessInput | InsertInput | UpdateInput | DeleteInput;

export const stringOperations: OperationDef<AnyInput, StringState>[] = [
  {
    id: "access",
    label: "Access",
    description: "Read the character at a given index directly.",
    run: (input) => runAccess(input as AccessInput),
    sourceByLanguage: accessCode,
    complexity: { time: { single: "O(1)" }, space: "O(1)" },
  },
  {
    id: "insert",
    label: "Insert",
    description: "Insert a character at a chosen position, shifting later characters right. Use index 0 for the beginning or index = length for the end.",
    run: (input) => runInsert(input as InsertInput),
    sourceByLanguage: insertCode,
    complexity: { time: { best: "O(1) — insert at end", average: "O(n)", worst: "O(n) — insert at beginning" }, space: "O(n) to rebuild in Java/Python" },
  },
  {
    id: "update",
    label: "Update",
    description: "Overwrite the character at a given index.",
    run: (input) => runUpdate(input as UpdateInput),
    sourceByLanguage: updateCode,
    complexity: { time: { single: "O(1), or O(n) to rebuild an immutable string" }, space: "O(1)" },
  },
  {
    id: "delete",
    label: "Delete",
    description: "Delete the character at a chosen position, shifting later characters left.",
    run: (input) => runDelete(input as DeleteInput),
    sourceByLanguage: deleteCode,
    complexity: { time: { best: "O(1) — delete at end", average: "O(n)", worst: "O(n) — delete at beginning" }, space: "O(1)" },
  },
];
