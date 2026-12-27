import type { TopicContent } from "@/features/visualizer/lib/content-types";
import { middleElementCode, buildMiddleElementTrace } from "@/features/visualizer/lib/linked-list-algo-trace";

const FILE_NAME = { c: "middle.c", cpp: "middle.cpp", java: "Main.java", python: "middle.py" };

const quizFor = () => [
  {
    question: "Why does the slow/fast pointer technique find the middle in a single pass?",
    options: [
      "Fast moves twice as fast as slow, so when fast has covered the whole list, slow has covered exactly half",
      "It sorts the list first",
      "It counts the nodes using a hash set",
      "It only works on even-length lists",
    ],
    answerIndex: 0,
    explanation: "The 2:1 speed ratio is exactly what guarantees slow sits at the midpoint when fast runs out of list.",
  },
  {
    question: "For the list [10, 20, 30, 40, 50], where does slow end up?",
    options: ["On node 30 (index 2)", "On node 20 (index 1)", "On node 40 (index 3)", "On node 50 (index 4)"],
    answerIndex: 0,
    explanation: "With 5 nodes, fast exhausts the list after 2 full steps, leaving slow on the single true middle, index 2.",
  },
  {
    question: "What is the time and space complexity of this approach?",
    options: ["O(n) time, O(1) space", "O(n) time, O(n) space", "O(log n) time, O(1) space", "O(1) time, O(1) space"],
    answerIndex: 0,
    explanation: "A single pass with two pointers and no auxiliary data structure.",
  },
  {
    question: "What would the brute-force two-pass alternative need to do differently?",
    options: [
      "Count the list's length first, then traverse again to the n/2-th node",
      "Use recursion instead of a loop",
      "Sort the list first",
      "It's actually the same approach",
    ],
    answerIndex: 0,
    explanation: "Without knowing n in advance, there's no way to jump to 'halfway' without counting first.",
  },
  {
    question: "On a list of EVEN length (say 6 nodes), which node does `while (fast && fast->next)` land slow on?",
    options: [
      "The 4th node, the second of the two middle nodes",
      "The 3rd node, the first of the two middle nodes",
      "The last node",
      "The first node",
    ],
    answerIndex: 0,
    explanation: "Fast runs out one step earlier for even-length lists, leaving slow on the later of the two middles.",
  },
];

const matchFor = () => [
  { id: "slow", term: "Slow pointer", definition: "Advances one node per iteration" },
  { id: "fast", term: "Fast pointer", definition: "Advances two nodes per iteration" },
  { id: "middle", term: "Middle node", definition: "Where slow lands once fast reaches the end" },
  { id: "onepass", term: "Single pass", definition: "The whole list is visited only once, no separate counting pass needed" },
];

export const middleElementContent: TopicContent = {
  fileName: FILE_NAME,
  code: { c: middleElementCode("c"), cpp: middleElementCode("cpp"), java: middleElementCode("java"), python: middleElementCode("python") },
  pipeline: { c: buildMiddleElementTrace("c"), cpp: buildMiddleElementTrace("cpp"), java: buildMiddleElementTrace("java"), python: buildMiddleElementTrace("python") },
  problemStatement:
    "Given the head of a singly linked list, find and return its middle node in a single traversal, using a slow pointer that moves one step and a fast pointer that moves two steps per iteration.",

  quiz: { c: quizFor(), cpp: quizFor(), java: quizFor(), python: quizFor() },
  match: { c: matchFor(), cpp: matchFor(), java: matchFor(), python: matchFor() },

  complexity: {
    time: "O(n)",
    space: "O(1)",
    explanation:
      "The slow/fast pointer technique visits the list exactly once: fast advances twice as fast as slow, so by the time fast reaches the end, slow has covered exactly half the distance, landing on the middle node. No extra data structure is needed, just two pointers.",
    proof:
      "Each iteration advances fast by 2 and slow by 1. The loop runs ceil(n/2) times in the worst case, each iteration doing O(1) work, so O(n) total. Only two pointer variables are used regardless of list length, O(1) space.",
  },

  arrayLabel: "Linked List",
};
