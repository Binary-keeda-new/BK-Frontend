import type { LearnInfo } from "@/lib/engine/types";

export const queueLearnInfo: LearnInfo = {
  problemStatement: {
    description:
      "Implement a First-In-First-Out queue backed by a fixed-capacity buffer, supporting Enqueue(value), Dequeue(), Front(), and Rear(). Enqueue appends a new element at the rear; Dequeue removes and returns the element at the front, preserving arrival order. Enqueue on a full queue, and Dequeue/Front/Rear on an empty queue, must be reported as errors rather than silently corrupting state.",
    constraints: [
      "0 <= queue.size <= 10 (fixed capacity in this visualizer)",
      "-1000 <= value <= 1000",
      "Enqueue on a full queue (size == 10) raises an error instead of inserting.",
      "Dequeue, Front, and Rear on an empty queue raise an error instead of reading invalid memory.",
    ],
    example: {
      input: "queue = [7, 14, 21] (7 at front); Enqueue(10)",
      output: "[7, 14, 21, 10] (7 still at front, 10 at rear)",
      explanation: "10 is appended at the rear in O(1); the front is untouched, so the next Dequeue still removes 7 first.",
    },
  },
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
  diagram:
    '<svg viewBox="0 0 640 170" xmlns="http://www.w3.org/2000/svg" width="100%" style="max-width:640px"><defs><marker id="arrow-queue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 0 L 10 5 L 0 10 z" fill="var(--text-muted)" /></marker></defs><text x="10" y="18" font-family="system-ui, sans-serif" font-size="12" fill="var(--text-secondary)">Enqueue(10) onto [7, 14, 21] (7 at front)</text><g font-family="system-ui, sans-serif"><rect x="40" y="40" width="70" height="42" rx="6" ry="6" fill="var(--accent-orange)" fill-opacity="0.15" stroke="var(--accent-orange)" stroke-width="2"/><text x="75" y="66" font-size="14" fill="var(--text-primary)" font-weight="600" text-anchor="middle">7</text><rect x="130" y="40" width="70" height="42" rx="6" ry="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5"/><text x="165" y="66" font-size="14" fill="var(--text-primary)" font-weight="600" text-anchor="middle">14</text><rect x="220" y="40" width="70" height="42" rx="6" ry="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5"/><text x="255" y="66" font-size="14" fill="var(--text-primary)" font-weight="600" text-anchor="middle">21</text><rect x="310" y="40" width="70" height="42" rx="6" ry="6" fill="var(--accent-cyan)" fill-opacity="0.15" stroke="var(--accent-cyan)" stroke-width="2"/><text x="345" y="66" font-size="14" fill="var(--text-primary)" font-weight="600" text-anchor="middle">10</text></g><path d="M 345 20 L 345 40" stroke="var(--accent-cyan)" stroke-width="2" marker-end="url(#arrow-queue)"/><text x="345" y="14" font-family="system-ui, sans-serif" font-size="11" fill="var(--accent-cyan)" text-anchor="middle">enqueue (rear)</text><path d="M 75 115 L 75 82" stroke="var(--accent-orange)" stroke-width="2" marker-end="url(#arrow-queue)"/><text x="75" y="130" font-family="system-ui, sans-serif" font-size="11" fill="var(--accent-orange)" text-anchor="middle">dequeue (front)</text><text x="40" y="34" font-family="system-ui, sans-serif" font-size="11" fill="var(--text-muted)">front</text><text x="310" y="34" font-family="system-ui, sans-serif" font-size="11" fill="var(--text-muted)">rear</text></svg>',
};
