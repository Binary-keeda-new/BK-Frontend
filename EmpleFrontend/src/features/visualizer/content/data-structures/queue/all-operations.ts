import type { TopicContent, TopicVariant } from "@/features/visualizer/lib/content-types";
import { enqueueCode, buildEnqueueTrace, dequeueCode, buildDequeueTrace, peekCode, buildPeekTrace } from "@/features/visualizer/lib/queue-trace";

const FILE_NAME = { c: "queue.c", cpp: "queue.cpp", java: "Main.java", python: "queue.py" };

const enqueueVariant: TopicVariant = {
  id: "enqueue",
  label: "Enqueue",
  fileName: FILE_NAME,
  code: enqueueCode,
  pipeline: { c: buildEnqueueTrace("c"), cpp: buildEnqueueTrace("cpp"), java: buildEnqueueTrace("java"), python: buildEnqueueTrace("python") },
  problemStatement:
    "Given a queue and a new value, add that value to the back of the queue. The front of the queue, and every element already waiting in line, stays untouched; the new value simply joins the end of the line.",
};

const dequeueVariant: TopicVariant = {
  id: "dequeue",
  label: "Dequeue",
  fileName: FILE_NAME,
  code: dequeueCode,
  pipeline: { c: buildDequeueTrace("c"), cpp: buildDequeueTrace("cpp"), java: buildDequeueTrace("java"), python: buildDequeueTrace("python") },
  problemStatement:
    "Given a non-empty queue, remove and return the value at the front. In this array-backed version, every remaining element then shifts one slot forward so the queue's front stays anchored at index 0.",
};

const peekVariant: TopicVariant = {
  id: "peek",
  label: "Peek",
  fileName: FILE_NAME,
  code: peekCode,
  pipeline: { c: buildPeekTrace("c"), cpp: buildPeekTrace("cpp"), java: buildPeekTrace("java"), python: buildPeekTrace("python") },
  problemStatement:
    "Given a non-empty queue, report the value currently at the front without removing it. The queue is left completely unchanged, this is purely a read of the frontmost slot.",
};

const quizFor = (lang: string) => [
  {
    question: "Why is enqueue (adding at the back) O(1), while dequeue (removing from the front) is O(n) in this array-backed queue?",
    options: [
      "Enqueue only ever writes to the next free slot at the end, but dequeue has to shift every remaining element one slot left to keep the front at index 0",
      "They are both actually O(n)",
      "Enqueue is slower because it has to check capacity first",
      "There's no real difference between the two",
    ],
    answerIndex: 0,
    explanation: "Adding to the back touches exactly one slot. Removing from the front, with this simple array layout, means closing the gap by shifting every remaining element, O(n) work.",
  },
  {
    question: "queue = [4, 2, 7, 1]. After enqueue(9), what does the queue hold?",
    options: ["[4, 2, 7, 1, 9]", "[9, 4, 2, 7, 1]", "[4, 2, 7, 9, 1]", "[4, 2, 7, 1]"],
    answerIndex: 0,
    explanation: "Enqueue always appends at the back (the next free slot), so 9 lands at the end: [4, 2, 7, 1, 9].",
  },
  {
    question: "queue = [4, 2, 7, 1]. What does dequeue() return, and what does the queue become?",
    options: [
      "Returns 4; queue becomes [2, 7, 1]",
      "Returns 1; queue becomes [4, 2, 7]",
      "Returns 4; queue becomes [4, 2, 7, 1]",
      "Returns 9; queue becomes []",
    ],
    answerIndex: 0,
    explanation: "Dequeue always removes from the front (index 0). The value there, 4, is returned, and every remaining element shifts left: [2, 7, 1].",
  },
  {
    question: "What's the key difference between peek() and dequeue()?",
    options: [
      "peek() reads the front value without removing it; dequeue() reads it AND removes it",
      "They do exactly the same thing",
      "peek() removes from the back, dequeue() removes from the front",
      "peek() is only available in Python",
    ],
    answerIndex: 0,
    explanation: "peek() is a read-only lookup at the front, the queue is unchanged afterward. dequeue() both reads and removes that element.",
  },
  {
    question: "A real-world queue is often described as \"FIFO.\" What does that stand for, and how does it map to enqueue/dequeue?",
    options: [
      "First In, First Out, the first element enqueued is the first one dequeued",
      "Fast In, Fast Out, queues are always faster than stacks",
      "First In, Fast Out",
      "Final In, First Out",
    ],
    answerIndex: 0,
    explanation: "FIFO means whichever element has been waiting longest (enqueued first) is the one removed first, exactly the front-removal, back-insertion behavior shown here.",
  },
];

const matchFor = () => [
  { id: "enqueue", term: "Enqueue", definition: "Adding an element to the back (rear) of the queue" },
  { id: "dequeue", term: "Dequeue", definition: "Removing and returning the element at the front of the queue" },
  { id: "peek", term: "Peek / Front", definition: "Reading the front element without removing it" },
  { id: "fifo", term: "FIFO", definition: "First In, First Out, the order in which a queue releases its elements" },
  { id: "frontrear", term: "Front / Rear", definition: "The two ends of a queue, removals happen at the front, insertions at the rear" },
];

export const queueAllOperationsContent: TopicContent = {
  fileName: FILE_NAME,
  code: enqueueCode,
  pipeline: { c: buildEnqueueTrace("c"), cpp: buildEnqueueTrace("cpp"), java: buildEnqueueTrace("java"), python: buildEnqueueTrace("python") },
  variants: [enqueueVariant, dequeueVariant, peekVariant],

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
    time: "O(1)–O(n)",
    space: "O(n)",
    explanation:
      "Enqueue and peek are both O(1): enqueue only ever writes to the next free slot, while peek just reads a value. Dequeue is O(n) in this simple array-backed layout, because removing the front element means shifting every remaining element one slot left to keep the front anchored at index 0. (A circular buffer avoids this shifting and makes dequeue O(1) too, a common follow-up optimization.)",
    proof:
      "Enqueue: queue[size] = x; size++ touches exactly one slot and one variable, independent of how many elements are already in the queue, O(1).\n\n" +
      "Peek: reading queue[0] is a direct memory access, O(1).\n\n" +
      "Dequeue: after removing index 0, every one of the remaining (size - 1) elements must shift one slot left to close the gap, so T(n) = n - 1, which is O(n).\n\n" +
      "Space: the queue itself occupies O(n) space for its elements; every operation here uses only O(1) extra working variables.",
  },

  referenceTable: {
    c: {
      title: "Operation Complexity",
      columns: ["Operation", "Time Complexity", "Space Complexity"],
      rows: [
        ["Enqueue", "O(1)", "O(1)"],
        ["Dequeue (array-shifted)", "O(n)", "O(1)"],
        ["Dequeue (circular buffer)", "O(1)", "O(1)"],
        ["Peek / Front", "O(1)", "O(1)"],
      ],
    },
    cpp: {
      title: "Operation Complexity",
      columns: ["Operation", "Time Complexity", "Space Complexity"],
      rows: [
        ["Enqueue", "O(1)", "O(1)"],
        ["Dequeue (array-shifted)", "O(n)", "O(1)"],
        ["Dequeue (std::queue)", "O(1)", "O(1)"],
        ["Peek / Front", "O(1)", "O(1)"],
      ],
    },
    java: {
      title: "Operation Complexity",
      columns: ["Operation", "Time Complexity", "Space Complexity"],
      rows: [
        ["Enqueue", "O(1)", "O(1)"],
        ["Dequeue (array-shifted)", "O(n)", "O(1)"],
        ["Dequeue (LinkedList-backed Queue)", "O(1)", "O(1)"],
        ["Peek / Front", "O(1)", "O(1)"],
      ],
    },
    python: {
      title: "Operation Complexity",
      columns: ["Operation", "Time Complexity", "Space Complexity"],
      rows: [
        ["Enqueue", "O(1)", "O(1)"],
        ["Dequeue (list.pop(0))", "O(n)", "O(1)"],
        ["Dequeue (collections.deque)", "O(1)", "O(1)"],
        ["Peek / Front", "O(1)", "O(1)"],
      ],
    },
  },

  arrayLabel: "Queue",
};
