import type { TopicContent } from "@/features/visualizer/lib/content-types";
import { reverseListCode, buildReverseListTrace } from "@/features/visualizer/lib/linked-list-algo-trace";

const FILE_NAME = { c: "reverse.c", cpp: "reverse.cpp", java: "Main.java", python: "reverse.py" };

const quizFor = () => [
  {
    question: "Iterative reversal uses how many pointer variables at minimum?",
    options: ["3 (prev, curr, next)", "1", "5", "0"],
    answerIndex: 0,
    explanation: "You need to remember where you came from, where you are, and where you're going before overwriting a link.",
  },
  {
    question: "Why must `next` be saved before `curr->next` is overwritten?",
    options: [
      "Otherwise the rest of the list becomes unreachable, there would be no way to continue traversing forward",
      "It's just a style convention, order doesn't matter",
      "C requires variables to be declared before use",
      "It prevents a memory leak",
    ],
    answerIndex: 0,
    explanation: "Once curr->next is overwritten to point backward, the only way to reach the rest of the original list was through that pointer, which is why it must be saved first.",
  },
  {
    question: "What is the time and space complexity of the iterative reversal?",
    options: ["O(n) time, O(1) space", "O(n) time, O(n) space", "O(n^2) time, O(1) space", "O(1) time, O(1) space"],
    answerIndex: 0,
    explanation: "A single pass that rewires pointers in place, no extra structure proportional to n.",
  },
  {
    question: "After reversing [10, 20, 30], what becomes the new head?",
    options: ["The node holding 30 (the old tail)", "The node holding 10 (unchanged)", "A newly allocated node", "There is no head after reversal"],
    answerIndex: 0,
    explanation: "Flipping every link's direction naturally makes the old last node the new first node.",
  },
  {
    question: "What does `prev` represent at the moment the loop condition `curr != NULL` finally fails?",
    options: ["The new head of the reversed list", "The node that was just deleted", "Always NULL", "The original head, unchanged"],
    answerIndex: 0,
    explanation: "prev always trails one step behind curr, so once curr runs off the end, prev is sitting on the last node processed, the new head.",
  },
];

const matchFor = () => [
  { id: "prev", term: "prev", definition: "Trails one step behind curr, the new predecessor being assigned" },
  { id: "curr", term: "curr", definition: "The node currently having its next pointer flipped" },
  { id: "next", term: "next (saved)", definition: "A temporary copy of curr's original next, taken before it's overwritten" },
  { id: "newhead", term: "New head", definition: "The original list's last node, once reversal completes" },
];

export const reverseListContent: TopicContent = {
  fileName: FILE_NAME,
  code: { c: reverseListCode("c"), cpp: reverseListCode("cpp"), java: reverseListCode("java"), python: reverseListCode("python") },
  pipeline: { c: buildReverseListTrace("c"), cpp: buildReverseListTrace("cpp"), java: buildReverseListTrace("java"), python: buildReverseListTrace("python") },
  problemStatement: "Given the head of a singly linked list, reverse it in place so it runs in the opposite direction, returning the new head.",

  quiz: { c: quizFor(), cpp: quizFor(), java: quizFor(), python: quizFor() },
  match: { c: matchFor(), cpp: matchFor(), java: matchFor(), python: matchFor() },

  complexity: {
    time: "O(n)",
    space: "O(1)",
    explanation:
      "Iterative reversal visits each node exactly once, flipping its next pointer to point backward, using only three pointer variables (prev, curr, next) regardless of list length.",
    proof:
      "The loop runs exactly n times (once per node), each iteration doing a fixed number of pointer reassignments, O(n) total. Memory usage stays at three pointers no matter how long the list is, O(1) space. (The recursive version achieves the same time complexity but uses O(n) space for its call stack.)",
  },

  arrayLabel: "Linked List",
};
