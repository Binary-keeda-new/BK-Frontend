import type { TopicContent, TopicVariant } from "@/features/visualizer/lib/content-types";
import {
  traversalCode,
  buildTraversalTrace,
  insertCode,
  insertCodeAll,
  buildInsertionTrace,
  deleteCode,
  deleteCodeAll,
  buildDeletionTrace,
  searchCode,
  buildSearchTrace,
  updateCode,
  updateCodeAll,
  buildUpdateTrace,
} from "@/features/visualizer/lib/array-trace";

const FILE_NAME = { c: "arrays.c", cpp: "arrays.cpp", java: "Main.java", python: "arrays.py" };

const traversalVariant: TopicVariant = {
  id: "traversal",
  label: "Traversal",
  fileName: FILE_NAME,
  code: traversalCode,
  pipeline: { c: buildTraversalTrace("c"), cpp: buildTraversalTrace("cpp"), java: buildTraversalTrace("java"), python: buildTraversalTrace("python") },
  problemStatement:
    "Given an array of integers, visit every element exactly once, from the first index to the last, and print each value as it's reached. This is the most basic array operation, almost every other array algorithm (search, sum, max, reverse, ...) is built on top of this same left-to-right walk.",
};

const insertionVariant: TopicVariant = {
  id: "insertion",
  label: "Insertion",
  fileName: FILE_NAME,
  code: insertCode,
  pipeline: { c: buildInsertionTrace("c"), cpp: buildInsertionTrace("cpp"), java: buildInsertionTrace("java"), python: buildInsertionTrace("python") },
  inputs: [
    { type: "number", key: "index", label: "Insert at index", defaultValue: 2, min: 0, max: 5 },
    { type: "number", key: "value", label: "Value to insert", defaultValue: 6, min: -99, max: 99 },
  ],
  rebuild: (lang, values) => ({
    code: insertCodeAll(Number(values.index), Number(values.value))[lang],
    pipeline: buildInsertionTrace(lang, Number(values.index), Number(values.value)),
  }),
  problemStatement:
    "Given an array with at least one spare slot of capacity, insert a new value at a given index without losing any existing elements. Every element from that index onward must first shift one position to the right to free up the slot, then the new value is written into the gap, so later elements keep their relative order, just shifted.",
};

const deletionVariant: TopicVariant = {
  id: "deletion",
  label: "Deletion",
  fileName: FILE_NAME,
  code: deleteCode,
  pipeline: { c: buildDeletionTrace("c"), cpp: buildDeletionTrace("cpp"), java: buildDeletionTrace("java"), python: buildDeletionTrace("python") },
  inputs: [{ type: "number", key: "index", label: "Delete at index", defaultValue: 1, min: 0, max: 4 }],
  rebuild: (lang, values) => ({
    code: deleteCodeAll(Number(values.index))[lang],
    pipeline: buildDeletionTrace(lang, Number(values.index)),
  }),
  problemStatement:
    "Given an array and an index, remove the element at that index while keeping the remaining elements contiguous. Every element after the deleted index shifts one position to the left, closing the gap, so there's no hole left in the middle of the array.",
};

const searchVariant: TopicVariant = {
  id: "search",
  label: "Linear Search",
  fileName: FILE_NAME,
  code: searchCode,
  pipeline: { c: buildSearchTrace("c"), cpp: buildSearchTrace("cpp"), java: buildSearchTrace("java"), python: buildSearchTrace("python") },
  problemStatement:
    "Given an unsorted array and a target value, find the index of the target by checking elements one at a time from the start, stopping as soon as a match is found. If the loop finishes without a match, report that the target isn't present.",
};

const updateVariant: TopicVariant = {
  id: "update",
  label: "Update",
  fileName: FILE_NAME,
  code: updateCode,
  pipeline: { c: buildUpdateTrace("c"), cpp: buildUpdateTrace("cpp"), java: buildUpdateTrace("java"), python: buildUpdateTrace("python") },
  inputs: [
    { type: "number", key: "index", label: "Update at index", defaultValue: 3, min: 0, max: 4 },
    { type: "number", key: "value", label: "New value", defaultValue: 8, min: -99, max: 99 },
  ],
  rebuild: (lang, values) => ({
    code: updateCodeAll(Number(values.index), Number(values.value))[lang],
    pipeline: buildUpdateTrace(lang, Number(values.index), Number(values.value)),
  }),
  problemStatement:
    "Given an array, a valid index, and a new value, overwrite whatever is currently stored at that index with the new value. No other element moves, this is the cheapest array mutation, since the target address is known directly.",
};

const quizFor = (lang: string) => [
  {
    question: "Why is reading arr[i] an O(1) operation, no matter how large the array is?",
    options: [
      "The array's base address plus i times the element size gives the exact memory address directly, no searching required",
      "Arrays are always small in practice",
      "The computer caches every array in advance",
      "Arrays are sorted, so binary search is used internally",
    ],
    answerIndex: 0,
    explanation: "Because array elements sit at contiguous memory addresses, the address of arr[i] is computed directly (base + i * size) instead of being searched for.",
  },
  {
    question: "Why does inserting near the start of an array cost O(n) time?",
    options: [
      "Every element after the insertion point has to shift one slot to the right to make room",
      "The array has to be re-sorted",
      "The language recompiles the loop",
      `${lang === "python" ? "Python lists can't actually insert" : "Arrays can't hold new values"}`,
    ],
    answerIndex: 0,
    explanation: "Making room for a new element means every element after it moves one position over, which touches up to n elements in the worst case.",
  },
  {
    question: "What's the key difference between an array's capacity and its logical size?",
    options: [
      "Capacity is how many slots exist in memory; size is how many of those slots currently hold meaningful data",
      "They always mean the same thing",
      "Capacity only matters in Python",
      "Size is always one less than capacity",
    ],
    answerIndex: 0,
    explanation: "A fixed-size array can reserve more memory (capacity) than it's currently using (size), that spare room is what makes insertion without resizing possible.",
  },
];

const PRINT_VERB: Record<string, string> = {
  c: "printf",
  cpp: "cout",
  java: "System.out.println",
  python: "print",
};

const outputAndComplexityQuizFor = (lang: string) => [
  {
    question: "arr = {4, 2, 7, 1, 9}. What does the traversal variant print, visiting the array left to right?",
    options: ["4 2 7 1 9", "9 1 7 2 4", "1 2 4 7 9", "4 2 7 1 9 0"],
    answerIndex: 0,
    explanation: `Traversal visits index 0 through 4 in order, and ${PRINT_VERB[lang]} outputs each value as it's reached, producing the array in its original order.`,
  },
  {
    question: "arr = {4, 2, 7, 1, 9, _} (one spare slot). Inserting the value 6 at index 2 and printing the result produces:",
    options: ["4 2 6 7 1 9", "4 2 7 1 9 6", "6 4 2 7 1 9", "4 6 2 7 1 9"],
    answerIndex: 0,
    explanation: "Elements from index 2 onward (7, 1, 9) each shift one slot right to make room, then 6 is written into the freed index 2, giving 4 2 6 7 1 9.",
  },
  {
    question: "arr = {4, 2, 7, 1, 9}. Deleting the element at index 1 and printing the result produces:",
    options: ["4 7 1 9", "4 2 7 1", "2 7 1 9", "4 1 7 9"],
    answerIndex: 0,
    explanation: "The element at index 1 (value 2) is removed; every element after it (7, 1, 9) shifts one slot left, giving 4 7 1 9.",
  },
  {
    question: "arr = {4, 2, 7, 1, 9}. After running arr[3] = 8 and printing the array, the output is:",
    options: ["4 2 7 8 9", "4 2 7 1 8", "8 2 7 1 9", "4 2 8 1 9"],
    answerIndex: 0,
    explanation: "Update only overwrites the value at index 3 (changing 1 to 8), every other index is untouched, giving 4 2 7 8 9.",
  },
  {
    question: `arr = {4, 2, 7, 1, 9}. Linear search for target = 1 prints what, once it reaches a match?`,
    options: ["found at 3", "found at 1", "found at 2", "not found"],
    answerIndex: 0,
    explanation: "Index 0 holds 4, index 1 holds 2, index 2 holds 7, and index 3 holds 1, the target. The search stops and reports index 3.",
  },
  {
    question: "arr = {4, 2, 7, 1, 9}. Linear search for target = 10 prints:",
    options: ["not found", "found at -1", "found at 5", "0"],
    answerIndex: 0,
    explanation: "10 never appears in the array, so the loop runs to completion without a match and falls through to the \"not found\" branch.",
  },
  {
    question: "What is the time complexity of traversing every element of an n-element array, in the worst case?",
    options: ["O(n)", "O(1)", "O(log n)", "O(n^2)"],
    answerIndex: 0,
    explanation: "Traversal visits each of the n elements exactly once, doing O(1) work per element, so the total time is O(n).",
  },
  {
    question: "What is the time complexity of reading or writing arr[i] for a valid, known index i?",
    options: ["O(1)", "O(n)", "O(log n)", "O(n log n)"],
    answerIndex: 0,
    explanation: "arr[i] resolves directly to a memory address (base + i * elementSize), a single computation, independent of the array's size.",
  },
  {
    question: "What is the worst-case time complexity of linear search over n elements?",
    options: ["O(n)", "O(1)", "O(log n)", "O(sqrt n)"],
    answerIndex: 0,
    explanation: "If the target is at the last index or missing entirely, every one of the n elements must be checked before the search can conclude.",
  },
  {
    question: "Inserting or deleting at index 0 of an n-element array costs ___ time, while doing the same at the very end (with spare capacity) costs ___ time.",
    options: ["O(n); O(1)", "O(1); O(n)", "O(n); O(n)", "O(1); O(1)"],
    answerIndex: 0,
    explanation: "Changing the front forces every remaining element to shift, O(n) work, while changing the end (when room exists) touches nothing else, so it's O(1).",
  },
];

const OPERATIONS_TABLE = {
  title: "Operation Complexity",
  columns: ["Operation", "Time Complexity", "Space Complexity"],
  rows: [
    ["Traversal", "O(n)", "O(1)"],
    ["Access / Update (by index)", "O(1)", "O(1)"],
    ["Linear Search", "O(n)", "O(1)"],
    ["Insertion at the end (spare capacity)", "O(1)", "O(1)"],
    ["Insertion at the start or middle", "O(n)", "O(1)"],
    ["Deletion at the end", "O(1)", "O(1)"],
    ["Deletion at the start or middle", "O(n)", "O(1)"],
  ],
};

const matchFor = () => [
  { id: "traverse", term: "Traversal", definition: "Visiting every element of the array exactly once, typically with a single loop" },
  { id: "insert", term: "Insertion", definition: "Shifting elements right to make room, then writing a new value into the freed slot" },
  { id: "delete", term: "Deletion", definition: "Shifting elements left to close the gap left by a removed value" },
  { id: "search", term: "Linear search", definition: "Checking each element in order until a match is found or the array ends" },
  { id: "update", term: "Update", definition: "Overwriting the value at a known index, O(1), since no shifting is needed" },
  { id: "index", term: "Index", definition: "The position of an element, counted from 0 at the start of the array" },
];

export const arraysAllOperationsContent: TopicContent = {
  fileName: FILE_NAME,
  code: traversalCode,
  pipeline: { c: buildTraversalTrace("c"), cpp: buildTraversalTrace("cpp"), java: buildTraversalTrace("java"), python: buildTraversalTrace("python") },
  variants: [traversalVariant, insertionVariant, deletionVariant, searchVariant, updateVariant],

  quiz: {
    c: [...quizFor("c"), ...outputAndComplexityQuizFor("c")],
    cpp: [...quizFor("cpp"), ...outputAndComplexityQuizFor("cpp")],
    java: [...quizFor("java"), ...outputAndComplexityQuizFor("java")],
    python: [...quizFor("python"), ...outputAndComplexityQuizFor("python")],
  },

  match: {
    c: matchFor(),
    cpp: matchFor(),
    java: matchFor(),
    python: matchFor(),
  },

  complexity: {
    time: "O(1)–O(n)",
    space: "O(n)",
    explanation:
      "Access and update are O(1): the address of any index is computed directly from the array's base address. Traversal and linear search are O(n), since every element may need to be visited. Insertion and deletion are O(n) in the worst case (inserting or deleting near the front shifts every element after it), but O(1) when the change happens at the very end and there's spare capacity. Space is O(n) for the array itself, plus O(1) extra working variables for any of these operations, none of them need auxiliary storage proportional to the input.",
    proof:
      "Access/Update: arr[i] resolves to the memory address base + i * elementSize, a single arithmetic computation independent of n or i, so T(n) = O(1).\n\n" +
      "Traversal/Search: each visits at most n elements once, doing O(1) work per element, so T(n) = O(n). Search can exit early on a match, but the worst case (no match, or a match at the last index) still visits all n.\n\n" +
      "Insertion/Deletion at index k: up to (n - k) elements shift by one position, each shift being O(1), so the worst case (k = 0) is T(n) = O(n). The best case (k = n, inserting/deleting at the end with room to spare) shifts nothing, so T(n) = O(1).\n\n" +
      "Space: every operation here works in place on the existing array, needing only a handful of extra O(1) variables (loop counters, a temp value), none allocate storage that grows with n. The array itself occupies O(n) space, which is the dominant term.",
  },

  referenceTable: {
    c: OPERATIONS_TABLE,
    cpp: OPERATIONS_TABLE,
    java: OPERATIONS_TABLE,
    python: OPERATIONS_TABLE,
  },
};
