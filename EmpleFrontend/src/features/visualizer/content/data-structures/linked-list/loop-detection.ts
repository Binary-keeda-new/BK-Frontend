import type { TopicContent } from "@/features/visualizer/lib/content-types";
import { loopDetectionCode, buildLoopDetectionTrace } from "@/features/visualizer/lib/linked-list-algo-trace";

const FILE_NAME = { c: "loop.c", cpp: "loop.cpp", java: "Main.java", python: "loop.py" };

const quizFor = () => [
  {
    question: "Floyd's cycle detection algorithm uses:",
    options: [
      "Two pointers moving at different speeds (slow and fast)",
      "A hash set of visited node addresses",
      "Sorting the list first",
      "Reversing the list first",
    ],
    answerIndex: 0,
    explanation: "The slow/fast pointer trick detects a cycle in O(1) extra space, unlike the hash-set alternative.",
  },
  {
    question: "If slow and fast ever point to the same node, what can we conclude?",
    options: ["The list contains a cycle", "The list is sorted", "The list has exactly one node", "The list is empty"],
    answerIndex: 0,
    explanation: "A faster pointer can only lap a slower one if they're both looping around the same cycle.",
  },
  {
    question: "Why can the loop condition `fast != NULL && fast->next != NULL` never become false when a cycle exists?",
    options: [
      "Because every node's next pointer leads somewhere, there is no NULL anywhere in a cyclic list",
      "Because the list is circular by definition",
      "Because fast always stops after 2 steps",
      "It can become false, cycles don't change that",
    ],
    answerIndex: 0,
    explanation: "This is exactly why the slow==fast check is needed to terminate, waiting for NULL would loop forever.",
  },
  {
    question: "What is the time and space complexity of Floyd's algorithm?",
    options: ["O(n) time, O(1) space", "O(n) time, O(n) space", "O(n^2) time, O(1) space", "O(1) time, O(1) space"],
    answerIndex: 0,
    explanation: "Two pointers, no extra data structure, each node visited a bounded number of times.",
  },
  {
    question: "Once a cycle is detected, how is the cycle's STARTING node found?",
    options: [
      "Reset one pointer to head, advance both one step at a time, they meet again exactly at the cycle's start",
      "The first meeting point is always the start",
      "Restart with a hash set",
      "It cannot be determined",
    ],
    answerIndex: 0,
    explanation: "This is a provable consequence of the distances involved in Floyd's algorithm, a classic follow-up technique.",
  },
];

const matchFor = () => [
  { id: "slow", term: "Slow pointer", definition: "Advances one node per iteration" },
  { id: "fast", term: "Fast pointer", definition: "Advances two nodes per iteration" },
  { id: "cycle", term: "Cycle", definition: "A node's next pointer leads back to an earlier node instead of NULL" },
  { id: "meet", term: "Meeting point", definition: "Where slow and fast collide, proof that a cycle exists" },
];

export const loopDetectionContent: TopicContent = {
  fileName: FILE_NAME,
  code: { c: loopDetectionCode("c", true), cpp: loopDetectionCode("cpp", true), java: loopDetectionCode("java", true), python: loopDetectionCode("python", true) },
  pipeline: {
    c: buildLoopDetectionTrace("c", true),
    cpp: buildLoopDetectionTrace("cpp", true),
    java: buildLoopDetectionTrace("java", true),
    python: buildLoopDetectionTrace("python", true),
  },
  problemStatement: "Given the head of a linked list that may contain a cycle, determine whether one exists, using Floyd's slow/fast pointer technique in O(1) extra space.",

  inputs: [
    {
      type: "select",
      key: "hasLoop",
      label: "List",
      defaultValue: "with-loop",
      options: [
        { label: "Linked list WITH a loop", value: "with-loop" },
        { label: "Linked list WITHOUT a loop", value: "without-loop" },
      ],
    },
  ],
  rebuild: (lang, values) => {
    const hasLoop = values.hasLoop !== "without-loop";
    return { code: loopDetectionCode(lang, hasLoop), pipeline: buildLoopDetectionTrace(lang, hasLoop) };
  },

  quiz: { c: quizFor(), cpp: quizFor(), java: quizFor(), python: quizFor() },
  match: { c: matchFor(), cpp: matchFor(), java: matchFor(), python: matchFor() },

  complexity: {
    time: "O(n)",
    space: "O(1)",
    explanation:
      "Floyd's algorithm uses two pointers, slow (1 step) and fast (2 steps). If there's no cycle, fast reaches NULL in at most n/2 iterations. If there is a cycle, fast eventually laps slow, they must meet within one full trip around the cycle. Either way, the work is bounded by a constant multiple of n.",
    proof:
      "Once both pointers are inside the cycle, the gap between them shrinks by exactly 1 each iteration (fast gains 1 step on slow). A non-negative integer gap that shrinks by 1 every step must reach 0 within at most (cycle length) iterations, so detection completes in O(n) total steps, using only two pointer variables, O(1) space.",
  },

  arrayLabel: "Linked List",
};
