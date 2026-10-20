import type { LearnInfo } from "@/lib/engine/types";

export const redBlackTreeLearnInfo: LearnInfo = {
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
};
