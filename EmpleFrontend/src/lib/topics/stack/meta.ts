import type { LearnInfo } from "@/lib/engine/types";

export const stackLearnInfo: LearnInfo = {
  whatIsIt:
    "A stack is a Last-In-First-Out (LIFO) data structure: you can only add or remove the element at the 'top'.",
  whyUseful:
    "Stacks power function call tracking (the call stack), undo/redo history, expression parsing, and backtracking algorithms.",
  howItWorks: [
    "Push adds a new element on top of the stack.",
    "Pop removes and returns the top element.",
    "Peek (or Top) returns the top element without removing it.",
    "All three operations only ever touch the top, so they run in O(1).",
  ],
  limitations: ["No random access — you cannot read the 2nd-from-top element without first popping the top."],
};
