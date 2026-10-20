import type { LearnInfo } from "@/lib/engine/types";

export const conversionLearnInfo: LearnInfo = {
  whatIsIt:
    "Two classic exercises in making one data structure behave like another: implementing a stack's LIFO behavior using only queues, and a queue's FIFO behavior using only stacks.",
  whyUseful:
    "The point isn't that you'd actually do this in production — it's that solving it forces a precise understanding of what makes a stack a stack and a queue a queue, and it's a very common interview question for exactly that reason.",
  howItWorks: [
    "Stack from a queue: on every push, enqueue the new value, then rotate the queue (dequeue-and-re-enqueue every earlier element) so the newest value ends up at the front. Pop then becomes a plain dequeue.",
    "Queue from two stacks: always push new values onto an 'in' stack. To dequeue, if an 'out' stack is empty, pour everything from 'in' into 'out' (which reverses the order back to oldest-first), then pop from 'out'.",
    "In both cases, one operation does the 'expensive' rearranging so the other stays O(1) — or O(1) amortized, in the two-stack queue's case.",
  ],
  limitations: [
    "The queue-from-stacks version's dequeue is only O(1) amortized across many calls — any single call right after 'out' empties costs O(n) for the transfer.",
  ],
};
