import type { OperationDef } from "@/lib/engine/types";
import type { BSTState, InsertInput, SearchInput, DeleteInput, TraverseInput } from "./types";
import { runInsert, runSearch, runDelete, runInorder, runPreorder, runPostorder } from "./engine";
import { insertCode, searchCode, deleteCode, inorderCode, preorderCode, postorderCode } from "./code";

type AnyInput = InsertInput | SearchInput | DeleteInput | TraverseInput;

const balancedComplexity = {
  time: { best: "O(log n) — balanced tree", average: "O(log n)", worst: "O(n) — degenerate / skewed tree" },
  space: "O(1) iterative, O(h) recursion stack",
};

export const bstOperations: OperationDef<AnyInput, BSTState>[] = [
  {
    id: "insert",
    label: "Insert",
    description: "Insert a value by comparing it down the tree until an empty spot is found. Duplicate values are a no-op.",
    run: (input) => runInsert(input as InsertInput),
    sourceByLanguage: insertCode,
    complexity: balancedComplexity,
  },
  {
    id: "search",
    label: "Search",
    description: "Walk from the root, going left or right based on comparisons, until the value is found or a null pointer is reached.",
    run: (input) => runSearch(input as SearchInput),
    sourceByLanguage: searchCode,
    complexity: balancedComplexity,
  },
  {
    id: "delete",
    label: "Delete",
    description: "Remove a value, handling the leaf, one-child, and two-children cases (the latter via the inorder successor).",
    run: (input) => runDelete(input as DeleteInput),
    sourceByLanguage: deleteCode,
    complexity: balancedComplexity,
  },
  {
    id: "inorder",
    label: "Inorder",
    description: "Visit left subtree, then the node, then right subtree — yields values in ascending sorted order.",
    run: (input) => runInorder(input as TraverseInput),
    sourceByLanguage: inorderCode,
    complexity: { time: { single: "O(n)" }, space: "O(h) recursion stack" },
  },
  {
    id: "preorder",
    label: "Preorder",
    description: "Visit the node, then left subtree, then right subtree — useful for copying a tree's structure.",
    run: (input) => runPreorder(input as TraverseInput),
    sourceByLanguage: preorderCode,
    complexity: { time: { single: "O(n)" }, space: "O(h) recursion stack" },
  },
  {
    id: "postorder",
    label: "Postorder",
    description: "Visit left subtree, then right subtree, then the node — useful for safely deleting a tree bottom-up.",
    run: (input) => runPostorder(input as TraverseInput),
    sourceByLanguage: postorderCode,
    complexity: { time: { single: "O(n)" }, space: "O(h) recursion stack" },
  },
];
