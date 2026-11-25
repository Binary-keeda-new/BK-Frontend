import type { LearnInfo } from "@/lib/engine/types";

export const stackLearnInfo: LearnInfo = {
  problemStatement: {
    description:
      "Implement a Last-In-First-Out stack backed by a fixed-capacity array, supporting Push(value), Pop(), Peek(), and IsEmpty(). Push appends a new element just past the current top; Pop removes and returns the top element; Peek reads the top element without removing it. Push on a full stack must report overflow, and Pop/Peek on an empty stack must report underflow, instead of touching invalid memory.",
    constraints: [
      "0 <= stack.size <= 10 (fixed capacity in this visualizer)",
      "-1000 <= value <= 1000",
      "Push on a full stack (size == 10) raises a stack-overflow error instead of inserting.",
      "Pop and Peek on an empty stack raise a stack-underflow error instead of reading invalid memory.",
    ],
    example: {
      input: "stack = [5, 12, 8] (8 on top); Push(10)",
      output: "[5, 12, 8, 10] (10 on top)",
      explanation: "10 is written directly above the previous top at index 3 and immediately becomes the new top — an O(1) operation that never touches the other elements.",
    },
  },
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
  diagram:
    '<svg viewBox="0 0 420 220" xmlns="http://www.w3.org/2000/svg" width="100%" style="max-width:420px"><defs><marker id="arrow-stack" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 0 L 10 5 L 0 10 z" fill="var(--text-muted)" /></marker></defs><text x="10" y="18" font-family="system-ui, sans-serif" font-size="12" fill="var(--text-secondary)">Push(10) onto [5, 12, 8]</text><g font-family="system-ui, sans-serif"><rect x="40" y="150" width="110" height="40" rx="6" ry="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5"/><text x="95" y="175" font-size="14" fill="var(--text-primary)" font-weight="600" text-anchor="middle">5</text><rect x="40" y="108" width="110" height="40" rx="6" ry="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5"/><text x="95" y="133" font-size="14" fill="var(--text-primary)" font-weight="600" text-anchor="middle">12</text><rect x="40" y="66" width="110" height="40" rx="6" ry="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5"/><text x="95" y="91" font-size="14" fill="var(--text-primary)" font-weight="600" text-anchor="middle">8</text><rect x="40" y="24" width="110" height="40" rx="6" ry="6" fill="var(--accent-cyan)" fill-opacity="0.15" stroke="var(--accent-cyan)" stroke-width="2"/><text x="95" y="49" font-size="14" fill="var(--text-primary)" font-weight="600" text-anchor="middle">10</text></g><path d="M 230 30 L 170 30" stroke="var(--accent-cyan)" stroke-width="2" marker-end="url(#arrow-stack)"/><text x="235" y="35" font-family="system-ui, sans-serif" font-size="12" fill="var(--accent-cyan)">push</text><text x="40" y="200" font-family="system-ui, sans-serif" font-size="11" fill="var(--text-muted)">bottom</text><text x="40" y="18" font-family="system-ui, sans-serif" font-size="11" fill="var(--text-muted)">top →</text></svg>',
};
