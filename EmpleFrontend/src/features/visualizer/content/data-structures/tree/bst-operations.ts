import type { TopicContent, TopicVariant } from "@/features/visualizer/lib/content-types";
import { bstInsertCode, buildBstInsertTrace, bstSearchCode, buildBstSearchTrace, bstDeleteCode, buildBstDeleteTrace } from "@/features/visualizer/lib/bst-operations-trace";

const FILE_NAME = { c: "bst.c", cpp: "bst.cpp", java: "Main.java", python: "bst.py" };

const insertVariant: TopicVariant = {
  id: "insert",
  label: "Insert",
  fileName: FILE_NAME,
  code: bstInsertCode,
  pipeline: { c: buildBstInsertTrace("c"), cpp: buildBstInsertTrace("cpp"), java: buildBstInsertTrace("java"), python: buildBstInsertTrace("python") },
  problemStatement:
    "Given the BST with root 8 (left child 3, right child 10; 3's children are 1 and 6; 10's right child is 14), insert the value 4. Starting at the root, compare 4 against each node and step left or right until an empty spot is found: 4 < 8 (go left), 4 > 3 (go right), 4 < 6 (go left, which is empty) -> 4 becomes 6's new left child.",
};

const searchTarget = 6;
const searchVariant: TopicVariant = {
  id: "search",
  label: "Search",
  fileName: FILE_NAME,
  code: {
    c: bstSearchCode("c", searchTarget),
    cpp: bstSearchCode("cpp", searchTarget),
    java: bstSearchCode("java", searchTarget),
    python: bstSearchCode("python", searchTarget),
  },
  pipeline: {
    c: buildBstSearchTrace("c", searchTarget),
    cpp: buildBstSearchTrace("cpp", searchTarget),
    java: buildBstSearchTrace("java", searchTarget),
    python: buildBstSearchTrace("python", searchTarget),
  },
  problemStatement:
    "Given the same base BST, search for a value starting at the root: go left if the target is smaller, right if larger, until the value is found or a NULL (empty) spot is reached. Try both a value that EXISTS (6, found in 2 comparisons) and one that doesn't (7, which falls off the tree) using the dropdown.",
  inputs: [
    {
      type: "select",
      key: "target",
      label: "Search for",
      defaultValue: "6",
      options: [
        { label: "6 (exists in the tree)", value: "6" },
        { label: "7 (does not exist)", value: "7" },
      ],
    },
  ],
  rebuild: (lang, values) => {
    const target = Number(values.target ?? 6);
    return { code: bstSearchCode(lang, target), pipeline: buildBstSearchTrace(lang, target) };
  },
};

const deleteVariant: TopicVariant = {
  id: "delete",
  label: "Delete",
  fileName: FILE_NAME,
  code: bstDeleteCode,
  pipeline: { c: buildBstDeleteTrace("c"), cpp: buildBstDeleteTrace("cpp"), java: buildBstDeleteTrace("java"), python: buildBstDeleteTrace("python") },
  problemStatement:
    "Given the same base BST, delete the value 3. Node 3 has TWO children (1 and 6), the most instructive case: find the in-order successor (the smallest value in 3's right subtree, which is 6 itself, since 6 has no left child), copy the successor's value into node 3's place, then remove the now-duplicate successor node from its old position.",
};

const quizFor = () => [
  {
    question: "What is the BST ordering invariant that insert, search, and delete all rely on?",
    options: [
      "For every node, everything in its left subtree is smaller and everything in its right subtree is larger",
      "Every node must have exactly two children",
      "Values must be inserted in sorted order",
      "The tree must be perfectly balanced at all times",
    ],
    answerIndex: 0,
    explanation: "This single recursive invariant is what lets every operation decide, with one comparison per node, which single subtree could possibly contain (or should contain) the value in question.",
  },
  {
    question: "Why are insert and search O(h), where h is the tree's height, rather than O(n)?",
    options: [
      "Each comparison eliminates an entire subtree from consideration, so the number of nodes visited is at most one per level, from the root down to a leaf",
      "They always visit every node once",
      "They use a hash table internally",
      "They are actually O(n) in every case",
    ],
    answerIndex: 0,
    explanation: "A single comparison at each node discards an entire subtree, so the work is bounded by the number of levels (the height), not the number of nodes.",
  },
  {
    question: "For the example BST (root 8), why does searching for 7 fail even though 7 is between 6 and 8?",
    options: [
      "The path dictated by comparisons is 8 -> 3 (7<8) -> 6 (7>3) -> NULL (7>6, and 6 has no right child), 7 simply was never inserted along that path",
      "7 should have been found, this indicates a bug",
      "The BST invariant doesn't apply to odd numbers",
      "Search always fails for values greater than the root's left child",
    ],
    answerIndex: 0,
    explanation: "A BST only ever contains the values actually inserted into it; the comparison path is forced by the tree's existing shape, and running off the end (hitting NULL) means the value isn't present, regardless of where it 'should' numerically fit between existing values.",
  },
  {
    question: "What are the three cases when deleting a node from a BST?",
    options: [
      "Leaf (no children, just remove it), one child (replace the node with its single child), two children (replace with the in-order successor or predecessor, then remove the duplicate)",
      "Only one case exists: always remove the node and reattach both children directly to the parent",
      "Root deletion, leaf deletion, and internal deletion",
      "Small value, medium value, and large value deletion",
    ],
    answerIndex: 0,
    explanation: "Each case needs different handling specifically because a BST node can have 0, 1, or 2 children, and naively unlinking a two-children node would disconnect one of its subtrees.",
  },
  {
    question: "Why can't the two-children delete case just pick an arbitrary descendant to replace the deleted node?",
    options: [
      "Only the in-order successor (smallest in the right subtree) or predecessor (largest in the left subtree) is guaranteed to keep the BST ordering invariant intact after the swap",
      "Any descendant works equally well",
      "The root must always be used as the replacement",
      "BSTs don't support deleting nodes with two children at all",
    ],
    answerIndex: 0,
    explanation: "The successor is larger than everything in the left subtree (it came from the right subtree) and smaller than everything else remaining in the right subtree (it was the smallest there), so moving it up preserves left-smaller/right-larger everywhere.",
  },
  {
    question: "In the example, why is node 6 its own in-order successor when deleting node 3?",
    options: [
      "The in-order successor is the smallest value in the right subtree, found by walking left as far as possible; since 6 (3's right child) has no left child at all, it IS the smallest value in that subtree",
      "6 happens to be the largest value in the whole tree",
      "The successor is always the node's direct right child, with no further walking needed",
      "It's a special case that only applies when the value is even",
    ],
    answerIndex: 0,
    explanation: "findMin walks left from the subtree's root until it can't anymore; here that's zero steps, since 6 itself has no left child, so 6 is immediately the minimum of its own subtree.",
  },
  {
    question: "After deleting 3 by copying in successor 6, what still needs to happen to the original node 6?",
    options: [
      "It must be removed from its old position (3's right child slot) by recursively calling delete again, now for value 6, on that same right subtree",
      "Nothing, the original node 6 can be safely left in the tree",
      "It becomes the new root of the entire tree",
      "It should be converted into a leaf node in-place",
    ],
    answerIndex: 0,
    explanation: "Without this second deletion call, the value 6 would appear twice in the tree (once in the old node 3's position, once in its original spot), breaking the structure; the recursive call cleans up the now-duplicate original node, which happens to be a simple leaf removal in this example.",
  },
];

const matchFor = () => [
  { id: "bst-invariant", term: "BST invariant", definition: "left subtree < node < right subtree, applied at every node" },
  { id: "insert", term: "Insert", definition: "Walk down comparing until an empty child slot is found, link the new node there" },
  { id: "search", term: "Search", definition: "Walk down comparing until the value matches or a NULL slot is reached (not found)" },
  { id: "successor", term: "In-order successor", definition: "The smallest value in a node's right subtree, found by walking left as far as possible" },
  { id: "two-children-delete", term: "Two-children delete", definition: "Copy in the successor's value, then delete the successor from its original spot" },
  { id: "height", term: "Height (h)", definition: "The number of levels from root to the deepest leaf, bounds the cost of every BST operation" },
];

export const bstOperationsContent: TopicContent = {
  fileName: FILE_NAME,
  code: bstInsertCode,
  pipeline: { c: buildBstInsertTrace("c"), cpp: buildBstInsertTrace("cpp"), java: buildBstInsertTrace("java"), python: buildBstInsertTrace("python") },
  variants: [insertVariant, searchVariant, deleteVariant],

  quiz: { c: quizFor(), cpp: quizFor(), java: quizFor(), python: quizFor() },
  match: { c: matchFor(), cpp: matchFor(), java: matchFor(), python: matchFor() },

  complexity: {
    time: "O(h)",
    space: "O(h)",
    explanation:
      "Insert, search, and delete all follow a single root-to-leaf path, making exactly one comparison per node visited, so their time cost is proportional to the tree's height h, not the number of nodes n. For a balanced tree h = O(log n), giving fast O(log n) operations, but for a degenerate, skewed tree (effectively a linked list) h = O(n), so the worst case is linear. Space is also O(h): an iterative implementation uses O(1) extra space plus the implicit recursion (for delete here, which recurses), whose call stack depth is bounded by h.",
    proof:
      "Let h be the height of the BST (the number of edges on the longest root-to-leaf path) and n the number of nodes.\n\n" +
      "Insert and search: each step compares the target against the current node and moves to exactly one child (left or right), never both, so the number of nodes visited is at most h + 1 (one per level from the root down to, at most, a leaf). Each comparison is O(1), so total time is O(h).\n\n" +
      "Delete (two-children case): locating the node to delete costs O(h) (same walk as search); finding the in-order successor via findMin walks further left, but never past the bottom of the tree, costing at most another O(h); the final recursive call to remove the duplicate successor is again bounded by O(h). Three O(h) phases chained together is still O(h).\n\n" +
      "Balanced case: a tree that is kept balanced (e.g. by an AVL or Red-Black self-balancing scheme) has h = O(log n), since each level can hold up to twice as many nodes as the one above it, giving O(log n) operations.\n\n" +
      "Worst case: if n values are inserted in sorted order into a plain (non-self-balancing) BST, every node ends up with only one child, forming a chain of height h = n - 1, degrading every operation to O(n), identical to a linked list. This is exactly why real-world systems favor self-balancing BSTs for guaranteed performance.",
  },

  referenceTable: {
    c: {
      title: "BST Operation Complexity",
      columns: ["Operation", "Balanced Tree", "Worst Case (skewed)"],
      rows: [
        ["Insert", "O(log n)", "O(n)"],
        ["Search", "O(log n)", "O(n)"],
        ["Delete", "O(log n)", "O(n)"],
      ],
    },
    cpp: {
      title: "BST Operation Complexity",
      columns: ["Operation", "Balanced Tree", "Worst Case (skewed)"],
      rows: [
        ["Insert", "O(log n)", "O(n)"],
        ["Search", "O(log n)", "O(n)"],
        ["Delete", "O(log n)", "O(n)"],
      ],
    },
    java: {
      title: "BST Operation Complexity",
      columns: ["Operation", "Balanced Tree", "Worst Case (skewed)"],
      rows: [
        ["Insert", "O(log n)", "O(n)"],
        ["Search", "O(log n)", "O(n)"],
        ["Delete", "O(log n)", "O(n)"],
      ],
    },
    python: {
      title: "BST Operation Complexity",
      columns: ["Operation", "Balanced Tree", "Worst Case (skewed)"],
      rows: [
        ["Insert", "O(log n)", "O(n)"],
        ["Search", "O(log n)", "O(n)"],
        ["Delete", "O(log n)", "O(n)"],
      ],
    },
  },
};
