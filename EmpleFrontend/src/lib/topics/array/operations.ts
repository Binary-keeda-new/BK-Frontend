import type { OperationDef } from "@/lib/engine/types";
import type { ArrayState, InsertInput, DeleteInput, UpdateInput } from "./types";
import { runInsert, runDelete, runUpdate } from "./engine";
import { insertCode, deleteCode, updateCode } from "./code";

export const arrayOperations: OperationDef<InsertInput | DeleteInput | UpdateInput, ArrayState>[] = [
  {
    id: "insert",
    label: "Insert",
    description:
      "Insert a value at a chosen index. Elements from that index onward shift right by one. Use index 0 for 'insert at beginning' or index = length for 'insert at end'.",
    run: (input) => runInsert(input as InsertInput),
    sourceByLanguage: insertCode,
    complexity: {
      time: { best: "O(1) — insert at end, no growth", average: "O(n)", worst: "O(n) — insert at beginning, plus growth copy" },
      space: "O(1) amortized, O(n) during a growth copy",
      notes: ["Appending at the end is amortized O(1); inserting earlier always shifts the remaining elements."],
    },
  },
  {
    id: "delete",
    label: "Delete",
    description: "Delete the value at a chosen index. Elements after it shift left by one to fill the gap.",
    run: (input) => runDelete(input as DeleteInput),
    sourceByLanguage: deleteCode,
    complexity: {
      time: { best: "O(1) — delete at end", average: "O(n)", worst: "O(n) — delete at beginning" },
      space: "O(1)",
    },
  },
  {
    id: "update",
    label: "Update",
    description: "Overwrite the value stored at a given index. Direct index access makes this O(1).",
    run: (input) => runUpdate(input as UpdateInput),
    sourceByLanguage: updateCode,
    complexity: {
      time: { single: "O(1)" },
      space: "O(1)",
    },
  },
];
