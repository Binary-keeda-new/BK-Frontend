import type { LearnInfo } from "@/lib/engine/types";

export const sortLL012LearnInfo: LearnInfo = {
  problemStatement: {
    description:
      "Given the head of a singly linked list in which every node's value is exactly 0, 1, or 2, rearrange the nodes in place so the list is sorted in ascending order, using only pointer relinking rather than swapping values or allocating new nodes.",
    constraints: [
      "The list has at least one node.",
      "Every node's value must be exactly 0, 1, or 2 — any other value is rejected as an error.",
      "Nodes are processed in a single left-to-right pass from head to tail.",
      "Only pointer relinking is allowed — no new nodes are created and no node values are overwritten.",
    ],
    example: {
      input: "list = 1 → 0 → 2 → 1 → 0 → 2 → 0",
      output: "0 → 0 → 0 → 1 → 1 → 2 → 2",
      explanation: "Each node is routed by value into a 0-bucket, 1-bucket, or 2-bucket, then the buckets are relinked in order: all 0s, then all 1s, then all 2s.",
    },
  },
  whatIsIt:
    "Given a linked list whose nodes only ever hold 0, 1, or 2, rearrange it into sorted order in a single pass, without comparing values the way a general sort would.",
  whyUseful:
    "It's the linked-list cousin of the Dutch National Flag array problem: when values are drawn from a small fixed set, you can partition in O(n) time and O(1) extra space just by rewiring pointers, instead of paying for a full O(n log n) sort.",
  howItWorks: [
    "Walk the list once from head to tail, one node at a time.",
    "For each node, route it — by relinking its pointer, not copying its value — into one of three buckets (zeros, ones, twos) based on what it holds.",
    "Once every node has been routed, concatenate the three buckets in a fixed order: every 0-node, then every 1-node, then every 2-node.",
    "Relink the tail of each non-empty bucket to the head of the next, and set the final tail's next pointer to null — the list is now sorted with zero extra node allocations.",
  ],
  limitations: ["Only works when values are restricted to a small, known set like {0, 1, 2} — for arbitrary values this reduces to a general sorting problem."],
  diagram: `<svg viewBox="0 0 640 210" xmlns="http://www.w3.org/2000/svg" width="100%" style="max-width:640px">
  <defs>
    <marker id="arrow-sort012" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 0 L 10 5 L 0 10 z" fill="var(--text-muted)" />
    </marker>
  </defs>
  <text x="10" y="18" font-family="system-ui, sans-serif" font-size="12" fill="var(--text-secondary)">Original list</text>
  <g font-family="monospace" font-size="13" text-anchor="middle" dominant-baseline="middle">
    <rect x="10" y="28" width="38" height="34" rx="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="29" y="46" fill="var(--text-primary)">1</text>
    <rect x="80" y="28" width="38" height="34" rx="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="99" y="46" fill="var(--text-primary)">0</text>
    <rect x="150" y="28" width="38" height="34" rx="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="169" y="46" fill="var(--text-primary)">2</text>
    <rect x="220" y="28" width="38" height="34" rx="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="239" y="46" fill="var(--text-primary)">1</text>
    <rect x="290" y="28" width="38" height="34" rx="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="309" y="46" fill="var(--text-primary)">0</text>
    <rect x="360" y="28" width="38" height="34" rx="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="379" y="46" fill="var(--text-primary)">2</text>
    <rect x="430" y="28" width="38" height="34" rx="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="449" y="46" fill="var(--text-primary)">0</text>
  </g>
  <g stroke="var(--text-muted)" stroke-width="1.5" marker-end="url(#arrow-sort012)">
    <line x1="48" y1="45" x2="78" y2="45" /><line x1="118" y1="45" x2="148" y2="45" /><line x1="188" y1="45" x2="218" y2="45" />
    <line x1="258" y1="45" x2="288" y2="45" /><line x1="328" y1="45" x2="358" y2="45" /><line x1="398" y1="45" x2="428" y2="45" />
    <line x1="468" y1="45" x2="500" y2="45" />
  </g>
  <text x="520" y="49" font-family="system-ui, sans-serif" font-size="11" fill="var(--text-muted)">null</text>
  <text x="10" y="98" font-family="system-ui, sans-serif" font-size="12" fill="var(--text-secondary)">Sorted (0-bucket → 1-bucket → 2-bucket)</text>
  <g font-family="monospace" font-size="13" text-anchor="middle" dominant-baseline="middle">
    <rect x="10" y="108" width="38" height="34" rx="6" fill="var(--accent-cyan)" fill-opacity="0.15" stroke="var(--accent-cyan)" stroke-width="2.5" /><text x="29" y="126" fill="var(--text-primary)">0</text>
    <rect x="80" y="108" width="38" height="34" rx="6" fill="var(--accent-cyan)" fill-opacity="0.15" stroke="var(--accent-cyan)" stroke-width="2.5" /><text x="99" y="126" fill="var(--text-primary)">0</text>
    <rect x="150" y="108" width="38" height="34" rx="6" fill="var(--accent-cyan)" fill-opacity="0.15" stroke="var(--accent-cyan)" stroke-width="2.5" /><text x="169" y="126" fill="var(--text-primary)">0</text>
    <rect x="220" y="108" width="38" height="34" rx="6" fill="var(--accent-green)" fill-opacity="0.15" stroke="var(--accent-green)" stroke-width="2.5" /><text x="239" y="126" fill="var(--text-primary)">1</text>
    <rect x="290" y="108" width="38" height="34" rx="6" fill="var(--accent-green)" fill-opacity="0.15" stroke="var(--accent-green)" stroke-width="2.5" /><text x="309" y="126" fill="var(--text-primary)">1</text>
    <rect x="360" y="108" width="38" height="34" rx="6" fill="var(--accent-orange)" fill-opacity="0.15" stroke="var(--accent-orange)" stroke-width="2.5" /><text x="379" y="126" fill="var(--text-primary)">2</text>
    <rect x="430" y="108" width="38" height="34" rx="6" fill="var(--accent-orange)" fill-opacity="0.15" stroke="var(--accent-orange)" stroke-width="2.5" /><text x="449" y="126" fill="var(--text-primary)">2</text>
  </g>
  <g stroke="var(--text-muted)" stroke-width="1.5" marker-end="url(#arrow-sort012)">
    <line x1="48" y1="125" x2="78" y2="125" /><line x1="118" y1="125" x2="148" y2="125" /><line x1="188" y1="125" x2="218" y2="125" />
    <line x1="258" y1="125" x2="288" y2="125" /><line x1="328" y1="125" x2="358" y2="125" /><line x1="398" y1="125" x2="428" y2="125" />
    <line x1="468" y1="125" x2="500" y2="125" />
  </g>
  <text x="520" y="129" font-family="system-ui, sans-serif" font-size="11" fill="var(--text-muted)">null</text>
  <text x="29" y="168" font-family="system-ui, sans-serif" font-size="11" fill="var(--accent-cyan)" text-anchor="middle">0-bucket</text>
  <text x="239" y="168" font-family="system-ui, sans-serif" font-size="11" fill="var(--accent-green)" text-anchor="middle">1-bucket</text>
  <text x="449" y="168" font-family="system-ui, sans-serif" font-size="11" fill="var(--accent-orange)" text-anchor="middle">2-bucket</text>
</svg>`,
};
