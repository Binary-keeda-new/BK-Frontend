import type { LearnInfo } from "@/lib/engine/types";

export const redBlackTreeLearnInfo: LearnInfo = {
  problemStatement: {
    description:
      "Implement Insert(value), Search(value), and Delete(value) for a Red-Black Tree — a self-balancing Binary Search Tree where every node is colored red or black. Insert performs a normal BST insert, colors the new node red, and then walks back up the tree resolving any red-red violation via recoloring or rotation (RB-INSERT-FIXUP), so all five red-black invariants — including equal black-height on every root-to-leaf path — are restored before the operation finishes.",
    constraints: [
      "0 <= number of nodes <= 31 (kept small so the tree stays readable)",
      "-1000 <= value <= 1000",
      "All values are distinct — inserting a duplicate value is a no-op, same as the plain BST.",
      "The root is always forced black at the end of every insertion.",
    ],
    example: {
      input: "tree seeded from [10, 18, 7, 15, 16, 30, 25, 40, 60, 2]; Insert(45)",
      output: "45 attaches as a red left child of 60, triggering a recolor-then-rotate fixup that makes 25 the new black root",
      explanation:
        "45 > 16, 45 > 25, 45 > 40, and 45 < 60, so it attaches as 60's left child. 60's uncle (30) is red, so the fixup recolors 60 and 30 black and 40 red; that pushes a new violation up one level (40 red under red 25), which a rotation at the old root (16) resolves — leaving 25 as the new black root.",
    },
  },
  whatIsIt:
    "A Red-Black Tree is a self-balancing Binary Search Tree where every node is colored red or black, and five invariants are always maintained: (1) every node is red or black, (2) the root is black, (3) every leaf (the implicit NIL) is black, (4) a red node never has a red child (no two reds in a row on any path), and (5) every path from a node down to any of its descendant NIL leaves passes through the same number of black nodes (equal black-height).",
  whyUseful:
    "Those five invariants together force the tree's height to stay within O(log n) of the number of nodes, no matter what order values are inserted in. That guarantees search, insert, and delete are all O(log n) in the worst case — unlike a plain BST, which can degrade to a straight line (O(n) per operation) if values arrive in sorted order.",
  howItWorks: [
    "Insert: perform a normal BST insert and color the new node red, then walk back up fixing any red-red violation — either by recoloring (when the new node's uncle is red) or by rotating (when the uncle is black), until the violation is resolved or the root is reached; the root is always forced black at the end.",
    "Search: identical to a plain BST search — compare against each node and go left or right — color plays no role in where values live, only in keeping the tree balanced.",
    "Delete is harder: physically removing a black node can break the equal-black-height invariant. The standard fix (RB-DELETE-FIXUP) walks up from the node that took the deleted spot, resolving the deficiency via the sibling's color: a red sibling is rotated into a black one; a black sibling with two black children lets the deficiency move up one level by recoloring; a black sibling with at least one red child resolves the deficiency immediately via a recolor plus rotation (with an extra rotation first if the red nephew is on the 'near' side).",
    "Duplicate-key policy: inserting a value already present in the tree is a no-op — exactly like this codebase's plain BST — the tree (and every node's color) is left unchanged.",
  ],
  limitations: [
    "Red-Black Trees are noticeably more complex to implement correctly than a plain BST — the insert and (especially) delete fixup logic has several cases that are easy to get subtly wrong.",
    "Each node needs an extra color bit, and every insert/delete does some extra rebalancing work — though that work is still bounded by O(log n), so the asymptotic cost stays the same as an unbalanced BST's best case.",
  ],
  diagram:
    '<svg viewBox="0 0 560 220" xmlns="http://www.w3.org/2000/svg" width="100%" style="max-width:560px"><defs><marker id="arrow-rbt" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 0 L 10 5 L 0 10 z" fill="var(--text-muted)" /></marker></defs><text x="10" y="18" font-family="system-ui, sans-serif" font-size="12" fill="var(--text-secondary)">Insert(45): red-red violation (60, 45) — red uncle (30) triggers a recolor</text><line x1="280" y1="50" x2="200" y2="110" stroke="var(--border-subtle)" stroke-width="1.5"/><line x1="280" y1="50" x2="360" y2="110" stroke="var(--accent-orange)" stroke-width="2"/><line x1="360" y1="110" x2="360" y2="170" stroke="var(--accent-orange)" stroke-width="2"/><g font-family="system-ui, sans-serif" font-size="13" font-weight="600" text-anchor="middle"><circle cx="280" cy="50" r="22" fill="var(--bg-panel)" stroke="var(--text-primary)" stroke-width="2"/><text x="280" y="55" fill="var(--text-primary)">40 (B)</text><circle cx="200" cy="110" r="22" fill="var(--accent-orange)" fill-opacity="0.15" stroke="var(--accent-orange)" stroke-width="2"/><text x="200" y="115" fill="var(--text-primary)">30 (R)</text><text x="200" y="138" font-size="10" font-weight="400" fill="var(--accent-orange)">uncle — red</text><circle cx="360" cy="110" r="22" fill="var(--accent-orange)" fill-opacity="0.15" stroke="var(--accent-orange)" stroke-width="2"/><text x="360" y="115" fill="var(--text-primary)">60 (R)</text><circle cx="360" cy="175" r="22" fill="var(--accent-cyan)" fill-opacity="0.15" stroke="var(--accent-cyan)" stroke-width="2"/><text x="360" y="180" fill="var(--text-primary)">45 (R)</text></g><text x="360" y="205" font-family="system-ui, sans-serif" font-size="11" fill="var(--accent-cyan)" text-anchor="middle">new node — two reds in a row</text></svg>',
};
