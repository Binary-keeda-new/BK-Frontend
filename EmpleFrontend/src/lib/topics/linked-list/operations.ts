import type { OperationDef } from "@/lib/engine/types";
import type { LinkedListState, InsertInput, DeleteInput, SearchInput, TraverseInput, LinkedListVariant } from "./types";
import { runInsert, runDelete, runSearch, runTraverse } from "./engine";
import {
  insertCode,
  deleteCode,
  searchCode,
  traverseCode,
  doublyInsertCode,
  doublyDeleteCode,
  circularInsertCode,
  circularDeleteCode,
  circularSearchCode,
  circularTraverseCode,
} from "./code";

type AnyInput = InsertInput | DeleteInput | SearchInput | TraverseInput;

/** Insert/delete/search/traverse produce the same resulting node sequence regardless
 * of variant — a singly, doubly, and circular list holding the same values are
 * indistinguishable from the "outside". What genuinely differs between variants is
 * the pointer-maintenance code (doubly rewires `prev` too; circular has no null
 * terminator and must detect wraparound) and how the visualizer draws the links.
 * So every variant reuses the exact same engine functions, with variant-specific
 * source code and descriptions. */
export function getOperationsForVariant(variant: LinkedListVariant): OperationDef<AnyInput, LinkedListState>[] {
  if (variant === "doubly") {
    return [
      {
        id: "insert",
        label: "Insert",
        description: "Insert a new node at a chosen position, rewiring both the next pointer and the prev pointer of its neighbors.",
        run: (input) => runInsert(input as InsertInput),
        sourceByLanguage: doublyInsertCode,
        complexity: { time: { best: "O(1) — insert at head", average: "O(n)", worst: "O(n) — insert at tail" }, space: "O(1) per node" },
      },
      {
        id: "delete",
        label: "Delete",
        description: "Delete the node at a chosen position. Because each node knows its predecessor, the predecessor doesn't need to be re-found by walking from the head.",
        run: (input) => runDelete(input as DeleteInput),
        sourceByLanguage: doublyDeleteCode,
        complexity: { time: { best: "O(1) — delete at head", average: "O(n)", worst: "O(n) — delete at tail" }, space: "O(1)" },
      },
      {
        id: "search",
        label: "Search",
        description: "Walk the list from the head, comparing each node's value until the target is found. The prev pointer isn't needed for a forward search.",
        run: (input) => runSearch(input as SearchInput),
        sourceByLanguage: searchCode,
        complexity: { time: { best: "O(1)", average: "O(n)", worst: "O(n)" }, space: "O(1)" },
      },
      {
        id: "traverse",
        label: "Traverse",
        description: "Visit every node from the head to the end. A doubly linked list could just as easily traverse backward from the tail using prev pointers — not shown here, but the structure supports it in O(n) either direction.",
        run: (input) => runTraverse(input as TraverseInput),
        sourceByLanguage: traverseCode,
        complexity: { time: { single: "O(n)" }, space: "O(1)" },
      },
    ];
  }

  if (variant === "circular") {
    return [
      {
        id: "insert",
        label: "Insert",
        description: "Insert a new node at a chosen position. The new tail's next pointer must still point back to the head to preserve the circle.",
        run: (input) => runInsert(input as InsertInput),
        sourceByLanguage: circularInsertCode,
        complexity: { time: { best: "O(1) — insert at head", average: "O(n)", worst: "O(n) — insert at tail (must find it)" }, space: "O(1) per node" },
      },
      {
        id: "delete",
        label: "Delete",
        description: "Delete the node at a chosen position, keeping the circular link intact — the last node's next must still point to the (possibly new) head.",
        run: (input) => runDelete(input as DeleteInput),
        sourceByLanguage: circularDeleteCode,
        complexity: { time: { best: "O(1) — delete at head", average: "O(n)", worst: "O(n) — delete at tail" }, space: "O(1)" },
      },
      {
        id: "search",
        label: "Search",
        description: "Walk the list starting at the head. Since there is no null terminator, the loop must stop once it arrives back at the head, not when it sees null.",
        run: (input) => runSearch(input as SearchInput),
        sourceByLanguage: circularSearchCode,
        complexity: { time: { best: "O(1)", average: "O(n)", worst: "O(n)" }, space: "O(1)" },
      },
      {
        id: "traverse",
        label: "Traverse",
        description: "Visit every node exactly once, stopping when the walk returns to the head — without an explicit stopping condition this would loop forever.",
        run: (input) => runTraverse(input as TraverseInput),
        sourceByLanguage: circularTraverseCode,
        complexity: { time: { single: "O(n)" }, space: "O(1)" },
      },
    ];
  }

  return [
    {
      id: "insert",
      label: "Insert",
      description: "Insert a new node at a chosen position. Use position 0 for 'insert at beginning' or position = length for 'insert at end'.",
      run: (input) => runInsert(input as InsertInput),
      sourceByLanguage: insertCode,
      complexity: { time: { best: "O(1) — insert at head", average: "O(n)", worst: "O(n) — insert at tail" }, space: "O(1) per node" },
    },
    {
      id: "delete",
      label: "Delete",
      description: "Delete the node at a chosen position, rewiring its predecessor's pointer.",
      run: (input) => runDelete(input as DeleteInput),
      sourceByLanguage: deleteCode,
      complexity: { time: { best: "O(1) — delete at head", average: "O(n)", worst: "O(n) — delete at tail" }, space: "O(1)" },
    },
    {
      id: "search",
      label: "Search",
      description: "Walk the list from the head, comparing each node's value until the target is found.",
      run: (input) => runSearch(input as SearchInput),
      sourceByLanguage: searchCode,
      complexity: { time: { best: "O(1)", average: "O(n)", worst: "O(n)" }, space: "O(1)" },
    },
    {
      id: "traverse",
      label: "Traverse",
      description: "Visit every node from the head to the end, in order.",
      run: (input) => runTraverse(input as TraverseInput),
      sourceByLanguage: traverseCode,
      complexity: { time: { single: "O(n)" }, space: "O(1)" },
    },
  ];
}

export const linkedListOperations = getOperationsForVariant("singly");
