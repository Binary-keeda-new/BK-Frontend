import type { LearnInfo } from "@/lib/engine/types";

export const queueLearnInfo: LearnInfo = {
  whatIsIt:
    "A queue is a First-In-First-Out (FIFO) data structure: elements are added at the rear and removed from the front, in the order they arrived.",
  whyUseful:
    "Queues model real-world waiting lines and are used for task scheduling, breadth-first search, and buffering data between producers and consumers.",
  howItWorks: [
    "Enqueue adds a new element at the rear.",
    "Dequeue removes and returns the element at the front.",
    "Front and Rear peek at either end without removing anything.",
    "A circular buffer (front/rear indices wrapping with modulo) lets a fixed array support both operations in O(1).",
  ],
  limitations: ["No random access — reaching an element in the middle requires dequeuing everything before it."],
};
