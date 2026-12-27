import type { TopicContent } from "@/features/visualizer/lib/content-types";
import { mergeListsCode, buildMergeListsTrace } from "@/features/visualizer/lib/linked-list-algo-trace";

const FILE_NAME = { c: "merge.c", cpp: "merge.cpp", java: "Main.java", python: "merge.py" };

const quizFor = () => [
  {
    question: "Merging two sorted linked lists of length m and n takes:",
    options: ["O(m+n) time", "O(m*n) time", "O(min(m,n)) time", "O(max(m,n)^2) time"],
    answerIndex: 0,
    explanation: "Each node from both lists is visited and attached exactly once.",
  },
  {
    question: "Why is a dummy head node used when merging?",
    options: [
      "It avoids special-casing which list's first node becomes the merged list's head",
      "It stores the running sum of all elements",
      "It is a required language feature",
      "It makes the merge impossible to do in-place",
    ],
    answerIndex: 0,
    explanation: "Every real node then always has a predecessor to attach to, no front-of-list branch needed.",
  },
  {
    question: "At each step, which node gets attached to the result?",
    options: [
      "The smaller of the two current front nodes",
      "Always list A's current node first, unconditionally",
      "A newly allocated node with a default value",
      "The node with the larger memory address",
    ],
    answerIndex: 0,
    explanation: "Picking the smaller front element at each step is exactly what keeps the merged result sorted.",
  },
  {
    question: "What happens once one list is exhausted?",
    options: [
      "The remaining (non-empty) list's remainder is attached directly, since it's already sorted",
      "The remaining nodes are discarded",
      "The remaining list is reversed first",
      "The merge is impossible past this point",
    ],
    answerIndex: 0,
    explanation: "No further comparisons are needed, the leftover tail can just be spliced on as-is.",
  },
  {
    question: "Does this merge need to allocate any new nodes for the data itself?",
    options: [
      "No, existing nodes from both lists are simply relinked into a new order",
      "Yes, one new node per element",
      "Yes, but only for list B's elements",
      "Yes, the entire result is a deep copy",
    ],
    answerIndex: 0,
    explanation: "Only pointers change, this is why the merge needs just O(1) extra space.",
  },
];

const matchFor = () => [
  { id: "dummy", term: "Dummy node", definition: "A placeholder that simplifies attaching the very first real result node" },
  { id: "tail", term: "tail", definition: "Always points at the last node attached to the result so far" },
  { id: "stable", term: "Stable merge", definition: "Equal values keep list A's node first, preserving relative order" },
  { id: "remainder", term: "Remainder", definition: "Whatever is left of one list once the other is fully consumed" },
];

export const mergeTwoListsContent: TopicContent = {
  fileName: FILE_NAME,
  code: { c: mergeListsCode("c"), cpp: mergeListsCode("cpp"), java: mergeListsCode("java"), python: mergeListsCode("python") },
  pipeline: { c: buildMergeListsTrace("c"), cpp: buildMergeListsTrace("cpp"), java: buildMergeListsTrace("java"), python: buildMergeListsTrace("python") },
  problemStatement: "Given the heads of two already-sorted singly linked lists, merge them into a single sorted list by relinking the existing nodes, with no extra allocation for the data itself.",

  quiz: { c: quizFor(), cpp: quizFor(), java: quizFor(), python: quizFor() },
  match: { c: matchFor(), cpp: matchFor(), java: matchFor(), python: matchFor() },

  complexity: {
    time: "O(m + n)",
    space: "O(1)",
    explanation:
      "This is the 'merge' half of merge sort, applied directly to linked lists. Because nodes can be re-pointed instead of copied, the merge needs zero extra space for the data, each of the m+n input nodes is visited and attached to the result exactly once.",
    proof:
      "The main loop runs until one list is exhausted, at most m+n iterations, each doing O(1) comparison and pointer work. The remainder is attached in O(1). Total: O(m+n) time, O(1) extra space (just a dummy node and a tail pointer).",
  },

  arrayLabel: "Linked List",
};
