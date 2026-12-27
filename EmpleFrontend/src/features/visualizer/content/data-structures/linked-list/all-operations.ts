import type { TopicContent, TopicVariant } from "@/features/visualizer/lib/content-types";
import {
  insertCode,
  buildInsertTrace,
  deleteCode,
  buildDeleteTrace,
  searchCode,
  buildSearchTrace,
  updateCode,
  buildUpdateTrace,
  type LLKind,
} from "@/features/visualizer/lib/linked-list-trace";

const FILE_NAME = { c: "linked_list.c", cpp: "linked_list.cpp", java: "Main.java", python: "linked_list.py" };

function codeRecord(fn: (lang: "c" | "cpp" | "java" | "python", kind: LLKind) => string, kind: LLKind) {
  return { c: fn("c", kind), cpp: fn("cpp", kind), java: fn("java", kind), python: fn("python", kind) };
}

function pipelineRecord(fn: (lang: "c" | "cpp" | "java" | "python", kind: LLKind) => ReturnType<typeof buildInsertTrace>, kind: LLKind) {
  return { c: fn("c", kind), cpp: fn("cpp", kind), java: fn("java", kind), python: fn("python", kind) };
}

const KINDS: { kind: LLKind; prefix: string }[] = [
  { kind: "singly", prefix: "Singly" },
  { kind: "doubly", prefix: "Doubly" },
  { kind: "circular", prefix: "Circular" },
];

const insertVariants: TopicVariant[] = KINDS.map(({ kind, prefix }) => ({
  id: `${kind}-insert`,
  label: `${prefix} • Insert`,
  fileName: FILE_NAME,
  code: codeRecord(insertCode, kind),
  pipeline: pipelineRecord(buildInsertTrace, kind),
  problemStatement:
    kind === "circular"
      ? "Insert a new node at the end of a circular linked list: splice it in after the current tail, then make sure its next pointer still wraps back to the head."
      : `Insert a new node at a given position in a ${kind} linked list: walk to the node just before that position, then rewire pointers so the new node sits between it and its old successor${kind === "doubly" ? ", updating both next and prev" : ""}.`,
}));

const deleteVariants: TopicVariant[] = KINDS.map(({ kind, prefix }) => ({
  id: `${kind}-delete`,
  label: `${prefix} • Delete`,
  fileName: FILE_NAME,
  code: codeRecord(deleteCode, kind),
  pipeline: pipelineRecord(buildDeleteTrace, kind),
  problemStatement:
    kind === "circular"
      ? "Delete the tail node of a circular linked list: find its predecessor, then make the predecessor the new tail, still wrapping its next pointer back to the head."
      : `Delete the node at a given position in a ${kind} linked list: find its predecessor, then re-link the predecessor directly to the deleted node's successor${kind === "doubly" ? ", updating both next and prev" : ""}.`,
}));

const searchVariants: TopicVariant[] = KINDS.map(({ kind, prefix }) => ({
  id: `${kind}-search`,
  label: `${prefix} • Search`,
  fileName: FILE_NAME,
  code: codeRecord(searchCode, kind),
  pipeline: pipelineRecord(buildSearchTrace, kind),
  problemStatement:
    kind === "circular"
      ? "Search a circular linked list for a target value, taking care to stop once traversal returns to the head rather than waiting for a NULL that will never come."
      : `Search a ${kind} linked list for a target value by walking from the head and comparing each node's data, one at a time.`,
}));

const updateVariants: TopicVariant[] = KINDS.map(({ kind, prefix }) => ({
  id: `${kind}-update`,
  label: `${prefix} • Update`,
  fileName: FILE_NAME,
  code: codeRecord(updateCode, kind),
  pipeline: pipelineRecord(buildUpdateTrace, kind),
  problemStatement: `Update the value stored at a given position in a ${kind} linked list: walk to that node, then overwrite its data field in place, no pointers need to change.`,
}));

const quizFor = () => [
  {
    question: "Before inserting a new node at position k (k > 0) in a singly linked list, what must you find first?",
    options: [
      "A pointer to the node at position k-1 (the predecessor)",
      "A pointer to the last node in the list",
      "The total number of nodes in the list",
      "Nothing, insertion needs no predecessor",
    ],
    answerIndex: 0,
    explanation: "Without the predecessor in hand, there's no node whose `next` pointer can be rewired to point at the new node.",
  },
  {
    question: "In a doubly linked list, inserting a node between A and B requires updating how many pointers?",
    options: ["4 (A.next, new.prev, new.next, B.prev)", "1", "2", "8"],
    answerIndex: 0,
    explanation: "Both the new node's own next/prev, and both neighbors' pointers back toward it, must be set for the list to stay consistent.",
  },
  {
    question: "When deleting the TAIL node of a circular linked list, what extra step is needed compared to a linear list?",
    options: [
      "The new tail's next pointer must still wrap back to the head",
      "Nothing extra, it's identical to a linear list",
      "The head pointer must be deleted too",
      "The list must be reversed first",
    ],
    answerIndex: 0,
    explanation: "A circular list never has a 'NULL' end, the predecessor becoming the new tail still needs to point back at head.",
  },
  {
    question: "Why does searching a circular linked list need a different loop condition than a linear one?",
    options: [
      "Because `next` is never NULL in a circular list, the loop must instead stop upon returning to the starting node",
      "Because circular lists can't be searched at all",
      "Because circular lists are always sorted",
      "Because search must go backward in a circular list",
    ],
    answerIndex: 0,
    explanation: "Checking for NULL in a circular list causes an infinite loop, the stopping condition must compare against the start node instead.",
  },
  {
    question: "What makes \"update\" the simplest of the four operations (insert, delete, search, update)?",
    options: [
      "It only overwrites a node's data field once that node is found, no pointers are rewired at all",
      "It never requires traversal",
      "It automatically keeps the list sorted",
      "It is actually the most complex of the four",
    ],
    answerIndex: 0,
    explanation: "Once you have a pointer to the right node, updating its value is a single assignment, no relinking needed.",
  },
  {
    question: "Deleting a node in a DOUBLY linked list, given a direct pointer to it, is faster than in a singly linked list because:",
    options: [
      "Its predecessor is reachable instantly via the node's own `prev` pointer, no separate search needed",
      "Doubly linked lists don't need to free memory",
      "Doubly linked lists are always shorter",
      "It isn't actually any faster",
    ],
    answerIndex: 0,
    explanation: "A singly linked list has to walk from the head to find the predecessor; a doubly linked list already has it one pointer away.",
  },
  {
    question: "Inserting at position 0 (the very front) of any of these linked lists is a special case because:",
    options: [
      "There is no predecessor node to walk to, the head pointer itself must be reassigned",
      "It's actually impossible to insert at the front",
      "It requires sorting the list first",
      "It only works for circular lists",
    ],
    answerIndex: 0,
    explanation: "Every other position has a predecessor whose `next` gets rewired; position 0 has none, so the external head reference must change instead.",
  },
  {
    question: "What is the time complexity of inserting, deleting, searching, or updating at an arbitrary position k in any of these linked lists?",
    options: ["O(k)", "O(1)", "O(log k)", "O(n^2)"],
    answerIndex: 0,
    explanation: "Reaching position k always requires walking k pointers from the head, there's no shortcut without random access.",
  },
];

const matchFor = () => [
  { id: "predecessor", term: "Predecessor", definition: "The node immediately before the one being inserted, deleted, or located" },
  { id: "insert", term: "Insert", definition: "Splice a new node between two existing nodes by rewiring their next (and prev) pointers" },
  { id: "delete", term: "Delete", definition: "Remove a node by re-linking its predecessor directly to its successor" },
  { id: "search", term: "Search", definition: "Walk from the head comparing each node's data against a target value" },
  { id: "update", term: "Update", definition: "Overwrite a node's stored value in place, no pointer changes needed" },
  { id: "wraparound", term: "Wrap-around", definition: "In a circular list, the tail's next pointer loops back to the head instead of NULL" },
];

export const linkedListAllOperationsContent: TopicContent = {
  fileName: FILE_NAME,
  code: insertVariants[0].code,
  pipeline: insertVariants[0].pipeline,
  variants: [...insertVariants, ...deleteVariants, ...searchVariants, ...updateVariants],

  quiz: { c: quizFor(), cpp: quizFor(), java: quizFor(), python: quizFor() },
  match: { c: matchFor(), cpp: matchFor(), java: matchFor(), python: matchFor() },

  complexity: {
    time: "O(n)",
    space: "O(1) extra",
    explanation:
      "Every operation here (insert, delete, search, update) at an arbitrary position k requires walking k pointers from the head first, there's no random access the way an array has. Once the right node (or its predecessor) is found, the actual pointer rewiring or value write is O(1). Insertion/deletion at the head is a special case that's O(1) overall, since no walk is needed.",
    proof:
      "Search: in the worst case the target is the last node (or absent), so up to n comparisons, O(n).\n\n" +
      "Insert/Delete at position k: walking to the predecessor costs O(k); the pointer rewiring itself is O(1) regardless of k. Worst case k = n-1, so O(n).\n\n" +
      "Update at position k: identical walk cost, O(k), then a single O(1) write.\n\n" +
      "Space: all four operations use O(1) extra working pointers; no auxiliary structure grows with n.",
  },

  referenceTable: {
    c: {
      title: "Operation Complexity by List Type",
      columns: ["Operation", "Singly", "Doubly", "Circular"],
      rows: [
        ["Insert at head", "O(1)", "O(1)", "O(1)*"],
        ["Insert at position k", "O(k)", "O(min(k, n-k))", "O(k)"],
        ["Delete at head", "O(1)", "O(1)", "O(1)*"],
        ["Delete given a node pointer", "O(n)**", "O(1)", "O(n)**"],
        ["Search", "O(n)", "O(n)", "O(n)"],
        ["Update at position k", "O(k)", "O(min(k, n-k))", "O(k)"],
      ],
    },
    cpp: {
      title: "Operation Complexity by List Type",
      columns: ["Operation", "Singly", "Doubly", "Circular"],
      rows: [
        ["Insert at head", "O(1)", "O(1)", "O(1)*"],
        ["Insert at position k", "O(k)", "O(min(k, n-k))", "O(k)"],
        ["Delete at head", "O(1)", "O(1)", "O(1)*"],
        ["Delete given a node pointer", "O(n)**", "O(1)", "O(n)**"],
        ["Search", "O(n)", "O(n)", "O(n)"],
        ["Update at position k", "O(k)", "O(min(k, n-k))", "O(k)"],
      ],
    },
    java: {
      title: "Operation Complexity by List Type",
      columns: ["Operation", "Singly", "Doubly", "Circular"],
      rows: [
        ["Insert at head", "O(1)", "O(1)", "O(1)*"],
        ["Insert at position k", "O(k)", "O(min(k, n-k))", "O(k)"],
        ["Delete at head", "O(1)", "O(1)", "O(1)*"],
        ["Delete given a node pointer", "O(n)**", "O(1)", "O(n)**"],
        ["Search", "O(n)", "O(n)", "O(n)"],
        ["Update at position k", "O(k)", "O(min(k, n-k))", "O(k)"],
      ],
    },
    python: {
      title: "Operation Complexity by List Type",
      columns: ["Operation", "Singly", "Doubly", "Circular"],
      rows: [
        ["Insert at head", "O(1)", "O(1)", "O(1)*"],
        ["Insert at position k", "O(k)", "O(min(k, n-k))", "O(k)"],
        ["Delete at head", "O(1)", "O(1)", "O(1)*"],
        ["Delete given a node pointer", "O(n)**", "O(1)", "O(n)**"],
        ["Search", "O(n)", "O(n)", "O(n)"],
        ["Update at position k", "O(k)", "O(min(k, n-k))", "O(k)"],
      ],
    },
  },

  arrayLabel: "Linked List",
};
