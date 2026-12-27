import type { TopicContent } from "@/features/visualizer/lib/content-types";
import { stackFromQueueCode, buildStackFromQueueTrace } from "@/features/visualizer/lib/stack-trace";

function quiz(lang: string) {
  return [
    {
      question: "What is the core trick that lets a single queue behave like a stack?",
      options: [
        "After enqueueing a new value, rotate the queue by dequeuing and re-enqueueing every older element, so the newest value ends up at the front",
        "Use two separate variables to track top and bottom",
        "Reverse the entire queue after every operation",
        "It's impossible, a queue can never simulate a stack",
      ],
      answerIndex: 0,
      explanation: "By rotating the queue right after each push so the newest element moves to the front, dequeue() always returns the most recently pushed value, exactly LIFO behavior.",
    },
    {
      question: "After push(1) then push(2), why does the queue end up as [2, 1] instead of [1, 2]?",
      options: [
        "push(2) enqueues 2 at the back (giving [1, 2]), then rotates once, dequeuing 1 and re-enqueueing it, which moves 2 to the front",
        "The queue is sorted automatically",
        "2 is inserted at the front directly",
        "It's a bug, the order should be [1, 2]",
      ],
      answerIndex: 0,
      explanation: "The rotation after each push always moves every older element to the back, one at a time, leaving the newest push at the very front, ready for the next pop().",
    },
    {
      question: "How many rotation steps does a single push require, if the queue already has k elements before the push?",
      options: [
        "k rotation steps (dequeue + enqueue), once for each of the k existing elements",
        "Always exactly 1 step, regardless of k",
        "0 steps, no rotation is ever needed",
        "k^2 steps",
      ],
      answerIndex: 0,
      explanation: "After enqueueing the new value, the algorithm rotates once for every element that was already in the queue, cycling each of them from front to back so the new value ends up at the front.",
    },
    {
      question: "What is the time complexity of push() in this queue-based stack, compared to push() on a plain array-backed stack?",
      options: [
        "O(n) here (due to the rotation), versus O(1) on a direct array-backed stack",
        "Both are O(1)",
        "Both are O(n)",
        "This approach is actually faster, at O(log n)",
      ],
      answerIndex: 0,
      explanation: "The rotation after every push costs O(k) where k is the current size, making push O(n) in the worst case, the price paid for building a stack purely out of queue operations.",
    },
    {
      question: "Why is pop() cheap (O(1)) in this design, even though push() is expensive?",
      options: [
        "Because every push already did the expensive work of rotating the most recent value to the front, pop() just has to dequeue that front element",
        "pop() is actually also O(n)",
        "pop() doesn't actually remove anything",
        "Because the queue is always empty by the time pop() is called",
      ],
      answerIndex: 0,
      explanation: "This is the classic \"make push costly\" trade-off: by doing the rotation work up front during push, pop() is reduced to a single O(1) dequeue.",
    },
  ];
}

function match() {
  return [
    { id: "rotation", term: "Rotation", definition: "Dequeuing an element and immediately re-enqueuing it, cycling it to the back" },
    { id: "makepushcostly", term: "\"Make push costly\"", definition: "The strategy used here: push does extra rotation work so pop stays O(1)" },
    { id: "onequeue", term: "Single-queue approach", definition: "Simulating a stack using just one underlying queue, instead of two" },
    { id: "fifoasLifo", term: "FIFO simulating LIFO", definition: "Using a First-In-First-Out structure, reordered via rotation, to behave First-In-Last-Out" },
    { id: "pushcost", term: "O(n) push", definition: "Each push rotates once per existing element, costing time proportional to the current size" },
    { id: "popcost", term: "O(1) pop", definition: "Popping is just a single dequeue, since rotation already put the right value at the front" },
  ];
}

export const stackUsingQueueContent: TopicContent = {
  fileName: { c: "stack_from_queue.c", cpp: "stack_from_queue.cpp", java: "Main.java", python: "stack_from_queue.py" },
  code: stackFromQueueCode,
  pipeline: {
    c: buildStackFromQueueTrace("c"),
    cpp: buildStackFromQueueTrace("cpp"),
    java: buildStackFromQueueTrace("java"),
    python: buildStackFromQueueTrace("python"),
  },

  problemStatement:
    "Implement a stack (LIFO) using only queue (FIFO) operations, enqueue, dequeue, and peek. On every push, enqueue the new element and then rotate the queue by dequeuing and re-enqueuing all the older elements behind it, so the newest element always ends up at the front of the queue, ready to be the next one popped.",

  quiz: { c: quiz("c"), cpp: quiz("cpp"), java: quiz("java"), python: quiz("python") },
  match: { c: match(), cpp: match(), java: match(), python: match() },

  complexity: {
    time: "O(n) push, O(1) pop",
    space: "O(n)",
    explanation:
      "Simulating a stack with a single queue makes push expensive and pop cheap. Every push enqueues the new value, then rotates the queue once for each element that was already present, dequeuing and re-enqueuing it, so the new value ends up at the front. That rotation costs O(k) for a queue that already holds k elements, making push O(n) in the worst case. Pop, however, is just a single dequeue, O(1), since the rotation work was already done during the preceding push.",
    proof:
      "Let k be the number of elements in the queue before a push.\n\n" +
      "push(x): one enqueue (O(1)) plus k rotation steps, each a dequeue + enqueue pair (O(1) each), so the total is O(k) = O(n) in the worst case (pushing onto an already-full stack).\n\n" +
      "pop(): a single dequeue, O(1), since the front of the queue is always guaranteed (by every prior push's rotation) to hold the most recently pushed, not-yet-popped value.\n\n" +
      "Space: the single underlying queue holds exactly as many elements as the stack conceptually contains, O(n), with no extra data structures needed beyond it.",
  },

  arrayLabel: "Queue",
};
