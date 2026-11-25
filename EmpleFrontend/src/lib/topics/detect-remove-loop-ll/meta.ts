import type { LearnInfo } from "@/lib/engine/types";

export const detectRemoveLoopLearnInfo: LearnInfo = {
  problemStatement: {
    description:
      "Given the head of a singly linked list that may contain a cycle — some node's next pointer points back to an earlier (or the same) node instead of eventually reaching null — determine whether a cycle exists, and if so, identify the node where it begins and remove it by unlinking the last node of the cycle.",
    constraints: [
      "The list has at least one node.",
      "At most one cycle is introduced, formed by pointing the last node's next back to some node at an earlier or equal index.",
      "Node values are parsed as plain numbers from a comma-separated list.",
      "When no loop is introduced, the algorithm must still terminate correctly by detecting the null tail.",
    ],
    example: {
      input: "list = 1 → 2 → 3 → 4 → 5, last node's next → node at index 2",
      output: "Loop starts at the node with value 3; after removal the list is 1 → 2 → 3 → 4 → 5 → null.",
      explanation: "The slow/fast pointers meet inside the loop, then resetting one pointer to the head and advancing both one step at a time proves the loop begins at value 3; node 5 (the last node in the loop) is unlinked from it.",
    },
  },
  whatIsIt:
    "Floyd's Cycle Detection (\"tortoise and hare\") finds whether a linked list has a cycle — some node's next pointer leads back to an earlier node instead of ending in null — and, if so, exactly where the loop starts, so it can be removed.",
  whyUseful:
    "It solves the problem in O(n) time and O(1) extra space, without needing a hash set to remember every node visited.",
  howItWorks: [
    "Phase 1: a slow pointer advances 1 node at a time, a fast pointer advances 2, both starting at the head.",
    "If the fast pointer ever reaches null (or its next is null), the list has no cycle — report that immediately and stop.",
    "If slow and fast ever land on the same node, a cycle exists; that meeting point is somewhere inside the loop, but not necessarily where the loop starts.",
    "Phase 2: reset one pointer to the head, then advance both pointers one step at a time. The node where they meet this time is provably the start of the loop — a classic, non-obvious result that follows from the arithmetic of the distances involved.",
    "Phase 3: walk forward from the loop's start until you find the node whose next pointer points back to it — that's the last node in the loop. Set its next to null to remove the loop.",
  ],
  limitations: ["If the list has no loop, phases 2 and 3 never run — phase 1 alone is enough to report that."],
  diagram: `<svg viewBox="0 0 640 220" xmlns="http://www.w3.org/2000/svg" width="100%" style="max-width:640px">
  <defs>
    <marker id="arrow-loopll" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 0 L 10 5 L 0 10 z" fill="var(--text-muted)" />
    </marker>
    <marker id="arrow-loopll-red" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 0 L 10 5 L 0 10 z" fill="var(--accent-red)" />
    </marker>
  </defs>
  <text x="10" y="18" font-family="system-ui, sans-serif" font-size="12" fill="var(--text-secondary)">list = 1 → 2 → 3 → 4 → 5, last node's next → node at index 2</text>
  <g font-family="monospace" font-size="13" text-anchor="middle" dominant-baseline="middle">
    <rect x="30" y="50" width="42" height="38" rx="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="51" y="70" fill="var(--text-primary)">1</text>
    <rect x="120" y="50" width="42" height="38" rx="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="141" y="70" fill="var(--text-primary)">2</text>
    <rect x="210" y="50" width="42" height="38" rx="6" fill="var(--accent-cyan)" fill-opacity="0.15" stroke="var(--accent-cyan)" stroke-width="2.5" /><text x="231" y="70" fill="var(--text-primary)">3</text>
    <rect x="300" y="50" width="42" height="38" rx="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="321" y="70" fill="var(--text-primary)">4</text>
    <rect x="390" y="50" width="42" height="38" rx="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="411" y="70" fill="var(--text-primary)">5</text>
  </g>
  <g stroke="var(--text-muted)" stroke-width="1.5" marker-end="url(#arrow-loopll)">
    <line x1="72" y1="69" x2="118" y2="69" /><line x1="162" y1="69" x2="208" y2="69" />
    <line x1="252" y1="69" x2="298" y2="69" /><line x1="342" y1="69" x2="388" y2="69" />
  </g>
  <text x="231" y="35" font-family="system-ui, sans-serif" font-size="11" fill="var(--accent-cyan)" text-anchor="middle">loop start (slow/fast re-meet here)</text>
  <path d="M 411 88 C 411 150, 231 150, 231 88" fill="none" stroke="var(--accent-red)" stroke-width="2.5" marker-end="url(#arrow-loopll-red)" />
  <text x="321" y="165" font-family="system-ui, sans-serif" font-size="12" fill="var(--accent-red)" text-anchor="middle">node 5's next points back to node 3 — the cycle</text>
  <text x="411" y="35" font-family="system-ui, sans-serif" font-size="11" fill="var(--text-muted)" text-anchor="middle">last node in loop</text>
  <text x="321" y="195" font-family="system-ui, sans-serif" font-size="12" fill="var(--text-secondary)" text-anchor="middle">Removing it: set node 5's next to null → 1 → 2 → 3 → 4 → 5 → null</text>
</svg>`,
};
