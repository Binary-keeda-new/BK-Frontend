import type { LearnInfo } from "@/lib/engine/types";

export const conversionLearnInfo: LearnInfo = {
  problemStatement: {
    description:
      "Implement a stack's push and pop operations using only queue operations (enqueue/dequeue), and separately implement a queue's enqueue and dequeue operations using only two stacks. Each emulation must preserve the correct LIFO (stack) or FIFO (queue) behavior using only the primitive operations of the underlying structure.",
    constraints: [
      "1 <= number of operations <= 100",
      "-1000 <= value <= 1000",
      "The stack emulation may use only one queue as backing storage.",
      "The queue emulation may use only two stacks ('in' and 'out') as backing storage.",
      "Pop/dequeue on an empty structure is invalid and should be reported as an error rather than crash.",
    ],
    example: {
      input: "push(1), push(2), push(3), pop() — stack emulated with a single queue",
      output: "pop() returns 3",
      explanation:
        "push(3) enqueues 3 at the rear, then rotates the queue twice so 3 cycles around to the front; pop() is then a plain dequeue, correctly returning the most recently pushed value.",
    },
  },
  whatIsIt:
    "Two classic exercises in making one data structure behave like another: implementing a stack's LIFO behavior using only queues, and a queue's FIFO behavior using only stacks.",
  whyUseful:
    "The point isn't that you'd actually do this in production — it's that solving it forces a precise understanding of what makes a stack a stack and a queue a queue, and it's a very common interview question for exactly that reason.",
  howItWorks: [
    "Stack from a queue — push: enqueue the new value at the rear, then rotate the queue (dequeue-and-re-enqueue every earlier element) so the newest value cycles all the way around to the front.",
    "Stack from a queue — pop: because push always leaves the newest value at the front, pop is just a plain dequeue — the queue's own front already matches the stack's top.",
    "Queue from two stacks — enqueue: always push the new value onto the 'in' stack, in O(1), regardless of what's currently in 'out'.",
    "Queue from two stacks — dequeue: if 'out' is empty, pour everything from 'in' into 'out' (popping each and pushing it over, which reverses the order back to oldest-first), then pop from 'out'. This transfer is the 'expensive' step, but amortized across many calls it still averages O(1) per dequeue.",
  ],
  limitations: [
    "The queue-from-stacks version's dequeue is only O(1) amortized across many calls — any single call right after 'out' empties costs O(n) for the transfer.",
  ],
  diagram: `<svg viewBox="0 0 640 220" xmlns="http://www.w3.org/2000/svg" width="100%" style="max-width:640px">
  <defs>
    <marker id="arrow-stackqueue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M0,0 L10,5 L0,10 z" fill="var(--text-muted)" />
    </marker>
  </defs>
  <text x="20" y="22" font-family="system-ui, sans-serif" font-size="12" fill="var(--text-secondary)" font-weight="600">Before: dequeue() needed, 'out' is empty</text>
  <text x="60" y="46" font-size="11" fill="var(--text-muted)" text-anchor="middle">in</text>
  <rect x="32" y="54" width="56" height="34" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5"/>
  <text x="60" y="71" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">3</text>
  <rect x="32" y="90" width="56" height="34" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5"/>
  <text x="60" y="107" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">2</text>
  <rect x="32" y="126" width="56" height="34" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5"/>
  <text x="60" y="143" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">1</text>
  <text x="190" y="46" font-size="11" fill="var(--text-muted)" text-anchor="middle">out</text>
  <rect x="162" y="54" width="56" height="106" rx="5" fill="none" stroke="var(--border-subtle)" stroke-width="1.5" stroke-dasharray="4 3"/>
  <text x="190" y="111" font-size="12" fill="var(--text-muted)" text-anchor="middle">empty</text>
  <path d="M100,108 C 135,68 135,148 158,108" fill="none" stroke="var(--text-muted)" stroke-width="1.5" marker-end="url(#arrow-stackqueue)"/>
  <text x="130" y="193" font-size="12" fill="var(--text-secondary)" text-anchor="middle">pop each from 'in', push onto 'out'</text>
  <text x="340" y="22" font-family="system-ui, sans-serif" font-size="12" fill="var(--text-secondary)" font-weight="600">After: order reversed, oldest on top</text>
  <text x="380" y="46" font-size="11" fill="var(--text-muted)" text-anchor="middle">in</text>
  <rect x="352" y="54" width="56" height="106" rx="5" fill="none" stroke="var(--border-subtle)" stroke-width="1.5" stroke-dasharray="4 3"/>
  <text x="380" y="111" font-size="12" fill="var(--text-muted)" text-anchor="middle">empty</text>
  <text x="500" y="46" font-size="11" fill="var(--text-muted)" text-anchor="middle">out</text>
  <rect x="472" y="54" width="56" height="34" rx="5" stroke="var(--accent-cyan)" stroke-width="2.5" fill="var(--accent-cyan)" fill-opacity="0.15"/>
  <text x="500" y="71" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">1</text>
  <rect x="472" y="90" width="56" height="34" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5"/>
  <text x="500" y="107" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">2</text>
  <rect x="472" y="126" width="56" height="34" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5"/>
  <text x="500" y="143" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">3</text>
  <text x="500" y="193" font-size="12" fill="var(--accent-cyan)" text-anchor="middle" font-weight="600">dequeue() returns 1</text>
</svg>`,
};
