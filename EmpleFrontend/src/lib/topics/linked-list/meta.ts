import type { LearnInfo } from "@/lib/engine/types";

export const linkedListLearnInfo: LearnInfo = {
  whatIsIt:
    "A singly linked list stores elements as separate nodes, each holding a value and a pointer to the next node. The list itself only needs to remember the 'head' (the first node).",
  whyUseful:
    "Insertion and deletion at the front — or anywhere, once you're positioned there — don't require shifting other elements, unlike an array.",
  howItWorks: [
    "Each node stores a value and a `next` pointer to the following node (or null at the end).",
    "To insert or delete at position i, first walk `i` pointer-hops from the head to find the right spot.",
    "Insertion splices a new node in by rewiring one or two `next` pointers.",
    "Deletion removes a node by rewiring its predecessor's `next` pointer to skip over it.",
  ],
  limitations: [
    "No random access: reaching position i always costs O(i) pointer hops, unlike an array's O(1) index.",
    "Each node needs extra memory for its pointer, compared to a plain array slot.",
  ],
};

export const doublyLinkedListLearnInfo: LearnInfo = {
  whatIsIt:
    "A doubly linked list is a singly linked list where every node also stores a pointer to its predecessor (`prev`), not just its successor (`next`).",
  whyUseful:
    "Backward traversal becomes O(n) instead of impossible, and deleting a node you already have a reference to is O(1) — you don't need to re-walk the list from the head to find its predecessor, unlike a singly linked list.",
  howItWorks: [
    "Each node stores `value`, `prev`, and `next`.",
    "Inserting or deleting a node means rewiring up to four pointers instead of two: the new/removed node's own prev/next, plus its neighbors' prev/next pointing back at it.",
    "The list can be walked forward from the head or backward from the tail, both in O(n).",
  ],
  limitations: ["Each node needs extra memory for the second pointer, and every insert/delete has more pointer bookkeeping to get right."],
};

export const circularLinkedListLearnInfo: LearnInfo = {
  whatIsIt:
    "A circular linked list has no null terminator — the last node's next pointer points back to the head, forming a loop. (This visualizer models a circular singly linked list; prev pointers can be added for a circular doubly linked list too.)",
  whyUseful:
    "Useful whenever data is naturally cyclic — round-robin task scheduling, a repeating playlist, or any buffer that should wrap back to the start once it reaches the end — without special-casing the 'end'.",
  howItWorks: [
    "Each node stores `value` and `next`, same as a singly linked list.",
    "The last node's `next` points to the head instead of null.",
    "Any traversal loop must stop by comparing the current pointer back to the head (or counting visited nodes) — checking for null would loop forever.",
  ],
  limitations: ["Every traversal needs an explicit stopping condition; a bug that forgets this causes an infinite loop, which doesn't happen with a null-terminated list."],
};
