import type { TopicContent, TopicVariant } from "@/features/visualizer/lib/content-types";
import { pushCode, buildPushTrace, popCode, buildPopTrace, stackPeekCode, buildStackPeekTrace } from "@/features/visualizer/lib/stack-trace";
import {
  stackPushLinkedListCode,
  buildStackPushLinkedListTrace,
  stackPopLinkedListCode,
  buildStackPopLinkedListTrace,
  stackPeekLinkedListCode,
  buildStackPeekLinkedListTrace,
} from "@/features/visualizer/lib/stack-linkedlist-trace";

const FILE_NAME = { c: "stack.c", cpp: "stack.cpp", java: "Main.java", python: "stack.py" };

const implInput = [
  {
    type: "select" as const,
    key: "impl",
    label: "Implementation",
    defaultValue: "array",
    options: [
      { label: "Array-based Stack", value: "array" },
      { label: "Linked-List-based Stack", value: "linked-list" },
    ],
  },
];

const pushVariant: TopicVariant = {
  id: "push",
  label: "Push",
  fileName: FILE_NAME,
  code: pushCode,
  pipeline: { c: buildPushTrace("c"), cpp: buildPushTrace("cpp"), java: buildPushTrace("java"), python: buildPushTrace("python") },
  problemStatement:
    "Given a stack and a new value, add that value to the top of the stack. Since a stack only grows and shrinks from one end, pushing never has to move any existing element, the new value is simply placed above the current top.",
  inputs: implInput,
  rebuild: (lang, values) =>
    values.impl === "linked-list"
      ? { code: stackPushLinkedListCode(lang), pipeline: buildStackPushLinkedListTrace(lang) }
      : { code: pushCode[lang], pipeline: buildPushTrace(lang) },
};

const popVariant: TopicVariant = {
  id: "pop",
  label: "Pop",
  fileName: FILE_NAME,
  code: popCode,
  pipeline: { c: buildPopTrace("c"), cpp: buildPopTrace("cpp"), java: buildPopTrace("java"), python: buildPopTrace("python") },
  problemStatement:
    "Given a non-empty stack, remove and return the value currently at the top. Only the topmost element is ever touched, every element below it stays exactly where it was.",
  inputs: implInput,
  rebuild: (lang, values) =>
    values.impl === "linked-list"
      ? { code: stackPopLinkedListCode(lang), pipeline: buildStackPopLinkedListTrace(lang) }
      : { code: popCode[lang], pipeline: buildPopTrace(lang) },
};

const peekVariant: TopicVariant = {
  id: "peek",
  label: "Peek",
  fileName: FILE_NAME,
  code: stackPeekCode,
  pipeline: { c: buildStackPeekTrace("c"), cpp: buildStackPeekTrace("cpp"), java: buildStackPeekTrace("java"), python: buildStackPeekTrace("python") },
  problemStatement:
    "Given a non-empty stack, report the value currently at the top without removing it. The stack is left completely unchanged, this is purely a read of the topmost slot.",
  inputs: implInput,
  rebuild: (lang, values) =>
    values.impl === "linked-list"
      ? { code: stackPeekLinkedListCode(lang), pipeline: buildStackPeekLinkedListTrace(lang) }
      : { code: stackPeekCode[lang], pipeline: buildStackPeekTrace(lang) },
};

const quizFor = (lang: string) => [
  {
    question: "Why are both push and pop O(1) on this array-backed stack, unlike a queue's O(n) dequeue?",
    options: [
      "Both operations only ever touch the top of the stack, no shifting of other elements is ever needed, since the open end and the closed end are the same end",
      "Stacks are always faster than queues for every operation",
      "push and pop secretly use a different data structure internally",
      "It's only O(1) for small stacks",
    ],
    answerIndex: 0,
    explanation: "A stack only ever adds or removes at one end (the top), so no other elements need to move, unlike a simple array queue, which has to shift elements to keep its front anchored at index 0.",
  },
  {
    question: "stack = [4, 2, 7]. After push(9), what does the stack hold, and where is the new top?",
    options: [
      "[4, 2, 7, 9], 9 is the new top",
      "[9, 4, 2, 7], 9 is pushed to the front",
      "[4, 2, 9, 7], 9 is inserted in the middle",
      "[4, 2, 7], push has no effect",
    ],
    answerIndex: 0,
    explanation: "Push always adds at the end (the top of the stack), so 9 becomes the new top: [4, 2, 7, 9].",
  },
  {
    question: "stack = [4, 2, 7, 9]. What does pop() return, and what does the stack become?",
    options: [
      "Returns 9; stack becomes [4, 2, 7]",
      "Returns 4; stack becomes [2, 7, 9]",
      "Returns 9; stack becomes [4, 2, 7, 9]",
      "Returns 4; stack becomes []",
    ],
    answerIndex: 0,
    explanation: "Pop always removes and returns the top, the most recently pushed value, 9, leaving [4, 2, 7].",
  },
  {
    question: "What does \"LIFO\" mean, and how does it describe a stack's behavior?",
    options: [
      "Last In, First Out, the most recently pushed element is the first one popped",
      "Linear In, Fast Out",
      "Last In, Forever Out, elements never get removed",
      "First In, Last Out, the opposite of what a stack actually does",
    ],
    answerIndex: 0,
    explanation: "A stack always pops whichever element was pushed most recently, the last one in is the first one out, hence LIFO.",
  },
  {
    question: "What's the difference between peek() and pop() on a stack?",
    options: [
      "peek() reads the top value without removing it; pop() reads it AND removes it",
      "They behave identically",
      "peek() removes from the bottom, pop() removes from the top",
      "peek() only works when the stack is empty",
    ],
    answerIndex: 0,
    explanation: "peek() is a read-only lookup at the top, the stack is unchanged afterward. pop() both reads and removes that element.",
  },
  {
    question: "On a linked-list-based stack, which node does push/pop operate on, and why is that O(1)?",
    options: [
      "The head node, inserting or removing at the head needs no traversal and no shifting of any other node",
      "The tail node, which must be reached by walking the whole list",
      "The middle node, found by a binary search",
      "It depends on the list's length",
    ],
    answerIndex: 0,
    explanation: "Treating head as the top means push is 'insert a new head' and pop is 'remove the head', both are pointer updates only, independent of how many nodes exist.",
  },
];

const matchFor = () => [
  { id: "push", term: "Push", definition: "Adding an element to the top of the stack" },
  { id: "pop", term: "Pop", definition: "Removing and returning the element at the top of the stack" },
  { id: "peek", term: "Peek / Top", definition: "Reading the top element without removing it" },
  { id: "lifo", term: "LIFO", definition: "Last In, First Out, the order in which a stack releases its elements" },
  { id: "callstack", term: "Call stack", definition: "A real-world stack: each function call is pushed, each return pops it off" },
  { id: "headastop", term: "head = top", definition: "On a linked-list stack, the head node plays the role of the top, for O(1) push/pop" },
];

export const stackAllOperationsContent: TopicContent = {
  fileName: FILE_NAME,
  code: pushCode,
  pipeline: { c: buildPushTrace("c"), cpp: buildPushTrace("cpp"), java: buildPushTrace("java"), python: buildPushTrace("python") },
  variants: [pushVariant, popVariant, peekVariant],

  quiz: {
    c: quizFor("c"),
    cpp: quizFor("cpp"),
    java: quizFor("java"),
    python: quizFor("python"),
  },

  match: {
    c: matchFor(),
    cpp: matchFor(),
    java: matchFor(),
    python: matchFor(),
  },

  complexity: {
    time: "O(1)",
    space: "O(n)",
    explanation:
      "Push, pop, and peek are all O(1), on both implementations. On an array-backed stack, every operation touches only the top element and the size counter, nothing else ever needs to move. On a linked-list-backed stack, the head node plays the role of the top, so push and pop are just pointer updates at the head, no traversal needed. This is the key structural advantage a stack has over a queue, which must shift elements (array) or track two ends (linked list) to keep its front anchored.",
    proof:
      "Array-based:\n" +
      "Push: stack[size] = x; size++ touches exactly one slot and one counter, independent of how many elements are already on the stack, O(1).\n" +
      "Pop: size--; top = stack[size] likewise touches one slot and one counter, O(1).\n" +
      "Peek: reading stack[size - 1] is a direct memory access, O(1).\n\n" +
      "Linked-list-based:\n" +
      "Push: allocate a node, set newNode->next = head, then head = newNode, two pointer writes, O(1).\n" +
      "Pop: read head->data, then head = head->next, O(1).\n" +
      "Peek: read head->data, O(1).\n\n" +
      "Space: the stack itself occupies O(n) space for its elements (plus one extra pointer per node for the linked-list version); every operation here uses only O(1) extra working variables.",
  },

  referenceTable: {
    c: {
      title: "Operation Complexity",
      columns: ["Operation", "Array-based", "Linked-List-based"],
      rows: [
        ["Push", "O(1)", "O(1)"],
        ["Pop", "O(1)", "O(1)"],
        ["Peek / Top", "O(1)", "O(1)"],
      ],
    },
    cpp: {
      title: "Operation Complexity",
      columns: ["Operation", "Array-based", "Linked-List-based"],
      rows: [
        ["Push", "O(1)", "O(1)"],
        ["Pop", "O(1)", "O(1)"],
        ["Peek / Top", "O(1)", "O(1)"],
      ],
    },
    java: {
      title: "Operation Complexity",
      columns: ["Operation", "Array-based", "Linked-List-based"],
      rows: [
        ["Push", "O(1)", "O(1)"],
        ["Pop", "O(1)", "O(1)"],
        ["Peek / Top", "O(1)", "O(1)"],
      ],
    },
    python: {
      title: "Operation Complexity",
      columns: ["Operation", "Array-based", "Linked-List-based"],
      rows: [
        ["Push (list.append)", "O(1)", "O(1)"],
        ["Pop (list.pop)", "O(1)", "O(1)"],
        ["Peek (list[-1])", "O(1)", "O(1)"],
      ],
    },
  },

  arrayLabel: "Stack",
  arrayOrientation: "vertical",
};
