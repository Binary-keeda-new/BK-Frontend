import type { QuizQuestion } from "@/features/visualizer/lib/content-types";

export const queueConceptsQuiz: QuizQuestion[] = [
  {
    question: "What does FIFO stand for, and how does it describe a queue?",
    options: [
      "First In, First Out: the element that has been waiting longest is the first one removed",
      "First In, Forever Out: elements never get removed",
      "Fast In, Fast Out",
      "Final In, First Out, the opposite of what a queue actually does",
    ],
    answerIndex: 0,
    explanation: "A queue always removes from the front and adds at the back, so whichever element arrived first leaves first, hence FIFO.",
  },
  {
    question: "Why does a plain array-based queue need either shifting or a circular buffer?",
    options: [
      "Without one of these, the front index keeps advancing every dequeue, wasting array slots that can never be reused",
      "Arrays cannot store queues at all",
      "Dequeue would otherwise be O(1) and that's undesirable",
      "It's purely a stylistic choice with no real consequence",
    ],
    answerIndex: 0,
    explanation: "If dequeue just increments a front pointer without wrapping or shifting, the slots before it are permanently abandoned, a circular buffer (wrap-around indices) reclaims them, and shifting reclaims them at the cost of O(n) per dequeue.",
  },
  {
    question: "In a circular queue, how is the next index computed after rear or front advances?",
    options: [
      "(index + 1) % capacity, wrapping back to 0 once the end of the array is reached",
      "index + 1, with no wrapping at all",
      "index - 1, moving backward",
      "A random index is chosen",
    ],
    answerIndex: 0,
    explanation: "The modulo operation makes the array behave like a ring: once rear or front reaches the last slot, the next step wraps back to index 0, reusing freed space.",
  },
  {
    question: "On a linked-list-based queue, why are BOTH a head pointer and a tail pointer kept (unlike a linked-list stack, which only needs head)?",
    options: [
      "Enqueue happens at the opposite end (tail) from dequeue (head), so reaching the back in O(1) requires a direct tail reference, otherwise appending would need an O(n) walk to the end",
      "A tail pointer is purely decorative and not required",
      "Queues never actually need a tail pointer",
      "The head pointer alone can locate the tail in O(1) without extra bookkeeping",
    ],
    answerIndex: 0,
    explanation: "A stack only ever touches one end (the head), but a queue touches both ends, insertion at the tail and removal at the head, so both must be tracked directly for O(1) operations.",
  },
  {
    question: "Why is a queue (not a stack) the natural structure for Breadth-First Search (BFS)?",
    options: [
      "BFS must visit all nodes at the current depth before any node at the next depth, which requires processing discovered nodes in the exact order they were found, FIFO order",
      "BFS always explores the most recently discovered node next",
      "A queue automatically sorts nodes by distance",
      "BFS has nothing to do with queues, only DFS does",
    ],
    answerIndex: 0,
    explanation: "Enqueuing neighbors and dequeuing from the front processes nodes level by level, exactly the FIFO order BFS needs; using a stack instead would turn it into DFS.",
  },
  {
    question: "What distinguishes a Deque (double-ended queue) from a regular queue?",
    options: [
      "A deque allows insertion and removal at BOTH ends, not just the back and front respectively",
      "A deque can only be used for integers",
      "A deque is strictly smaller than a queue",
      "A deque removes elements in sorted order",
    ],
    answerIndex: 0,
    explanation: "A regular queue restricts you to enqueue-at-back/dequeue-at-front; a deque generalizes this so both ends support push and pop.",
  },
  {
    question: "What is an input-restricted deque?",
    options: [
      "A deque that only allows insertion at ONE end, but removal from BOTH ends",
      "A deque that only allows removal at one end, but insertion at both",
      "A deque with a fixed maximum size of 1",
      "A deque that behaves exactly like a stack"
    ],
    answerIndex: 0,
    explanation: "Input-restricted means the restriction is on insertion (only one end), while removal stays unrestricted at both ends; output-restricted is the mirror image.",
  },
  {
    question: "How does a Priority Queue differ from a regular (FIFO) queue?",
    options: [
      "Elements are removed in order of priority (highest or lowest first), not strictly in arrival order",
      "A priority queue only ever holds one element at a time",
      "A priority queue is just a renamed stack",
      "Priority queues cannot be implemented efficiently",
    ],
    answerIndex: 0,
    explanation: "A priority queue's defining feature is that the next element removed is whichever has the best priority right now, regardless of when it arrived; it's commonly implemented with a heap for O(log n) insert/extract.",
  },
];
