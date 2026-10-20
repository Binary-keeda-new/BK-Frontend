import type { OperationDef } from "@/lib/engine/types";
import type { RedBlackTreeState, InsertInput, SearchInput, DeleteInput } from "./types";
import { runInsert, runSearch, runDelete } from "./engine";
import { insertCode, searchCode, deleteCode } from "./code";

type AnyInput = InsertInput | SearchInput | DeleteInput;

const balancedComplexity = {
  time: { best: "O(log n)", average: "O(log n)", worst: "O(log n) — height is always O(log n)" },
  space: "O(1) iterative, O(log n) recursion stack",
  notes: ["Contrast with a plain BST: BST search/insert/delete are O(log n) on average but degrade to O(n) worst case on skewed input. The red-black invariants rule that out entirely."],
};

export const redBlackTreeOperations: OperationDef<AnyInput, RedBlackTreeState>[] = [
  {
    id: "insert",
    label: "Insert",
    description: "Insert as a red leaf via normal BST insert, then fix any red-red violation by recoloring or rotating. Duplicate values are a no-op.",
    run: (input) => runInsert(input as InsertInput),
    sourceByLanguage: insertCode,
    complexity: balancedComplexity,
  },
  {
    id: "search",
    label: "Search",
    description: "Walk from the root, going left or right based on comparisons — identical to BST search; color only affects balance, not search order.",
    run: (input) => runSearch(input as SearchInput),
    sourceByLanguage: searchCode,
    complexity: balancedComplexity,
  },
  {
    id: "delete",
    label: "Delete",
    description: "Splice the node out (via its inorder successor if it has two children), then run delete-fixup to restore the equal-black-height property.",
    run: (input) => runDelete(input as DeleteInput),
    sourceByLanguage: deleteCode,
    complexity: balancedComplexity,
  },
];
