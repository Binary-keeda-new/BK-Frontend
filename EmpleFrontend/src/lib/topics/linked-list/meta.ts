import type { LearnInfo } from "@/lib/engine/types";

export const linkedListLearnInfo: LearnInfo = {
  problemStatement: {
    description:
      "Implement InsertAt(index, value), DeleteAt(index), Search(value), and Traverse for a singly linked list that exposes only a head pointer. Insert and Delete must walk pointer-by-pointer from the head to the target position — there is no random access the way there is in an array — and then splice the list back together by rewiring just the next pointers around that position.",
    constraints: [
      "0 <= number of nodes <= 20",
      "-1000 <= value <= 1000",
      "0 <= index <= length for InsertAt",
      "0 <= index < length for DeleteAt",
      "Each node stores exactly one value and one next pointer.",
    ],
    example: {
      input: "list = 10 -> 20 -> 30; InsertAt(index = 1, value = 5)",
      output: "10 -> 5 -> 20 -> 30",
      explanation:
        "The pointer walks one hop from the head to reach position 1, then splices a new node holding 5 between 10 and 20 by rewiring two next pointers — no shifting of values is needed.",
    },
  },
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
  diagram:
    '<svg viewBox="0 0 640 170" xmlns="http://www.w3.org/2000/svg" width="100%" style="max-width:640px"><defs><marker id="arrow-ll" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 0 L 10 5 L 0 10 z" fill="var(--text-muted)" /></marker></defs><text x="10" y="18" font-family="system-ui, sans-serif" font-size="12" fill="var(--text-secondary)">InsertAt(index=1, value=5): splice a new node between 10 and 20</text><g font-family="system-ui, sans-serif"><rect x="10" y="35" width="70" height="42" rx="6" ry="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5"/><text x="45" y="61" font-size="14" fill="var(--text-primary)" font-weight="600" text-anchor="middle">10</text><text x="15" y="95" font-size="11" fill="var(--text-muted)">head</text><rect x="150" y="35" width="70" height="42" rx="6" ry="6" fill="var(--accent-cyan)" fill-opacity="0.15" stroke="var(--accent-cyan)" stroke-width="2"/><text x="185" y="61" font-size="14" fill="var(--text-primary)" font-weight="600" text-anchor="middle">5</text><text x="150" y="95" font-size="11" fill="var(--text-secondary)">new node</text><rect x="290" y="35" width="70" height="42" rx="6" ry="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5"/><text x="325" y="61" font-size="14" fill="var(--text-primary)" font-weight="600" text-anchor="middle">20</text><rect x="430" y="35" width="70" height="42" rx="6" ry="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5"/><text x="465" y="61" font-size="14" fill="var(--text-primary)" font-weight="600" text-anchor="middle">30</text><text x="560" y="61" font-size="13" fill="var(--text-muted)">null</text></g><path d="M 80 56 L 150 56" stroke="var(--accent-cyan)" stroke-width="2" marker-end="url(#arrow-ll)"/><path d="M 220 56 L 290 56" stroke="var(--accent-cyan)" stroke-width="2" marker-end="url(#arrow-ll)"/><path d="M 360 56 L 430 56" stroke="var(--text-muted)" stroke-width="1.5" marker-end="url(#arrow-ll)"/><path d="M 500 56 L 545 56" stroke="var(--text-muted)" stroke-width="1.5" marker-end="url(#arrow-ll)"/><text x="105" y="48" font-size="11" fill="var(--accent-cyan)" text-anchor="middle">rewired</text><text x="255" y="48" font-size="11" fill="var(--accent-cyan)" text-anchor="middle">rewired</text><text x="10" y="135" font-family="system-ui, sans-serif" font-size="12" fill="var(--text-secondary)">Result: 10 -> 5 -> 20 -> 30 -> null</text></svg>',
};

export const doublyLinkedListLearnInfo: LearnInfo = {
  problemStatement: {
    description:
      "Extend the singly linked list so every node also stores a prev pointer, and implement the same InsertAt(index, value), DeleteAt(index), Search(value), and Traverse operations. Insert and Delete must now rewire up to four pointers — the new or removed node's own prev/next plus both neighbors' pointers back to it — instead of two, which is what makes backward traversal and O(1) deletion (given a direct node reference) possible.",
    constraints: [
      "0 <= number of nodes <= 20",
      "-1000 <= value <= 1000",
      "0 <= index <= length for InsertAt",
      "0 <= index < length for DeleteAt",
      "Each node stores exactly one value, one prev pointer, and one next pointer.",
    ],
    example: {
      input: "list = null <- 10 <-> 20 <-> 30 -> null; InsertAt(index = 1, value = 5)",
      output: "null <- 10 <-> 5 <-> 20 <-> 30 -> null",
      explanation:
        "The new node 5 is linked in between 10 and 20 by setting its own prev/next and then updating 10's next and 20's prev to point at it — four pointers total instead of the two a singly linked list needs.",
    },
  },
  whatIsIt:
    "A doubly linked list is a singly linked list where every node also stores a pointer to its predecessor (`prev`), not just its successor (`next`).",
  whyUseful:
    "Backward traversal becomes O(n) instead of impossible, and deleting a node you already have a reference to is O(1) — you don't need to re-walk the list from the head to find its predecessor, unlike a singly linked list.",
  howItWorks: [
    "Each node stores `value`, `prev`, and `next`.",
    "Inserting or deleting a node means rewiring up to four pointers instead of two: the new/removed node's own prev/next, plus its neighbors' prev/next pointing back at it.",
    "The list can be walked forward from the head or backward from the tail, both in O(n).",
    "Search and index-based Traverse still only move forward through `next`, exactly like a singly linked list — the `prev` pointer only pays off when you need to go backward or delete a node you already hold a reference to.",
  ],
  limitations: ["Each node needs extra memory for the second pointer, and every insert/delete has more pointer bookkeeping to get right."],
  diagram:
    '<svg viewBox="0 0 640 170" xmlns="http://www.w3.org/2000/svg" width="100%" style="max-width:640px"><defs><marker id="arrow-dll" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 0 L 10 5 L 0 10 z" fill="var(--text-muted)" /></marker></defs><text x="10" y="18" font-family="system-ui, sans-serif" font-size="12" fill="var(--text-secondary)">InsertAt(index=1, value=5): rewire prev and next on both sides</text><g font-family="system-ui, sans-serif"><rect x="10" y="40" width="70" height="42" rx="6" ry="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5"/><text x="45" y="66" font-size="14" fill="var(--text-primary)" font-weight="600" text-anchor="middle">10</text><rect x="150" y="40" width="70" height="42" rx="6" ry="6" fill="var(--accent-cyan)" fill-opacity="0.15" stroke="var(--accent-cyan)" stroke-width="2"/><text x="185" y="66" font-size="14" fill="var(--text-primary)" font-weight="600" text-anchor="middle">5</text><rect x="290" y="40" width="70" height="42" rx="6" ry="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5"/><text x="325" y="66" font-size="14" fill="var(--text-primary)" font-weight="600" text-anchor="middle">20</text><rect x="430" y="40" width="70" height="42" rx="6" ry="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5"/><text x="465" y="66" font-size="14" fill="var(--text-primary)" font-weight="600" text-anchor="middle">30</text></g><path d="M 80 52 L 150 52" stroke="var(--accent-cyan)" stroke-width="2" marker-end="url(#arrow-dll)"/><path d="M 150 72 L 80 72" stroke="var(--accent-cyan)" stroke-width="2" marker-end="url(#arrow-dll)"/><path d="M 220 52 L 290 52" stroke="var(--accent-cyan)" stroke-width="2" marker-end="url(#arrow-dll)"/><path d="M 290 72 L 220 72" stroke="var(--accent-cyan)" stroke-width="2" marker-end="url(#arrow-dll)"/><path d="M 360 52 L 430 52" stroke="var(--text-muted)" stroke-width="1.5" marker-end="url(#arrow-dll)"/><path d="M 430 72 L 360 72" stroke="var(--text-muted)" stroke-width="1.5" marker-end="url(#arrow-dll)"/><text x="110" y="100" font-size="11" fill="var(--text-secondary)" text-anchor="middle">next ↓ / prev ↑</text><text x="10" y="135" font-family="system-ui, sans-serif" font-size="12" fill="var(--text-secondary)">Result: null ← 10 ⟷ 5 ⟷ 20 ⟷ 30 → null</text></svg>',
};

export const circularLinkedListLearnInfo: LearnInfo = {
  problemStatement: {
    description:
      "Model a circular singly linked list, where the last node's next pointer points back to the head instead of null, and implement InsertAt(index, value), DeleteAt(index), Search(value), and Traverse on it. Because there is no null terminator, every traversal must stop by comparing the current pointer back to the head (or counting nodes visited) rather than checking for null.",
    constraints: [
      "0 <= number of nodes <= 20",
      "-1000 <= value <= 1000",
      "0 <= index <= length for InsertAt",
      "0 <= index < length for DeleteAt",
      "The last node's next pointer always points back to the current head, never to null.",
    ],
    example: {
      input: "list = 10 -> 20 -> 30 -> (back to 10); InsertAt(index = 1, value = 5)",
      output: "10 -> 5 -> 20 -> 30 -> (back to 10)",
      explanation:
        "5 is spliced in between 10 and 20 by rewiring two next pointers, exactly like a singly linked list; the last node (30) keeps pointing back to the unchanged head (10), preserving the loop.",
    },
  },
  whatIsIt:
    "A circular linked list has no null terminator — the last node's next pointer points back to the head, forming a loop. (This visualizer models a circular singly linked list; prev pointers can be added for a circular doubly linked list too.)",
  whyUseful:
    "Useful whenever data is naturally cyclic — round-robin task scheduling, a repeating playlist, or any buffer that should wrap back to the start once it reaches the end — without special-casing the 'end'.",
  howItWorks: [
    "Each node stores `value` and `next`, same as a singly linked list.",
    "The last node's `next` points to the head instead of null.",
    "Any traversal loop must stop by comparing the current pointer back to the head (or counting visited nodes) — checking for null would loop forever.",
    "Insert and Delete still only rewire `next` pointers, same as a singly linked list, but inserting or deleting right at the head needs extra care: the previously-last node's `next` must be re-pointed at whichever node becomes the new head, or the loop breaks.",
  ],
  limitations: ["Every traversal needs an explicit stopping condition; a bug that forgets this causes an infinite loop, which doesn't happen with a null-terminated list."],
  diagram:
    '<svg viewBox="0 0 640 190" xmlns="http://www.w3.org/2000/svg" width="100%" style="max-width:640px"><defs><marker id="arrow-cll" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 0 L 10 5 L 0 10 z" fill="var(--text-muted)" /></marker></defs><text x="10" y="18" font-family="system-ui, sans-serif" font-size="12" fill="var(--text-secondary)">InsertAt(index=1, value=5): the last node still loops back to head</text><g font-family="system-ui, sans-serif"><rect x="10" y="40" width="70" height="42" rx="6" ry="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5"/><text x="45" y="66" font-size="14" fill="var(--text-primary)" font-weight="600" text-anchor="middle">10</text><text x="15" y="100" font-size="11" fill="var(--text-muted)">head</text><rect x="150" y="40" width="70" height="42" rx="6" ry="6" fill="var(--accent-cyan)" fill-opacity="0.15" stroke="var(--accent-cyan)" stroke-width="2"/><text x="185" y="66" font-size="14" fill="var(--text-primary)" font-weight="600" text-anchor="middle">5</text><rect x="290" y="40" width="70" height="42" rx="6" ry="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5"/><text x="325" y="66" font-size="14" fill="var(--text-primary)" font-weight="600" text-anchor="middle">20</text><rect x="430" y="40" width="70" height="42" rx="6" ry="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5"/><text x="465" y="66" font-size="14" fill="var(--text-primary)" font-weight="600" text-anchor="middle">30</text></g><path d="M 80 61 L 150 61" stroke="var(--accent-cyan)" stroke-width="2" marker-end="url(#arrow-cll)"/><path d="M 220 61 L 290 61" stroke="var(--accent-cyan)" stroke-width="2" marker-end="url(#arrow-cll)"/><path d="M 360 61 L 430 61" stroke="var(--text-muted)" stroke-width="1.5" marker-end="url(#arrow-cll)"/><path d="M 465 82 C 465 150 45 150 45 82" stroke="var(--accent-green)" stroke-width="2" fill="none" marker-end="url(#arrow-cll)"/><text x="255" y="140" font-size="12" fill="var(--accent-green)" text-anchor="middle">30.next loops back to head (10), not null</text></svg>',
};
