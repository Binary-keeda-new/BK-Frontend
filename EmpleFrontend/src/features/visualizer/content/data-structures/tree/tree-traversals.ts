import type { TopicContent, TopicVariant } from "@/features/visualizer/lib/content-types";
import { preorderCode, buildPreorderTrace, inorderCode, buildInorderTrace, postorderCode, buildPostorderTrace } from "@/features/visualizer/lib/tree-traversal-trace";

const FILE_NAME = { c: "traversal.c", cpp: "traversal.cpp", java: "Main.java", python: "traversal.py" };

const preorderVariant: TopicVariant = {
  id: "preorder",
  label: "Preorder",
  fileName: FILE_NAME,
  code: preorderCode,
  pipeline: { c: buildPreorderTrace("c"), cpp: buildPreorderTrace("cpp"), java: buildPreorderTrace("java"), python: buildPreorderTrace("python") },
  problemStatement:
    "Given a binary tree, visit every node in Preorder: root first, then the entire left subtree, then the entire right subtree. For the example 7-node tree (1 at the root, 2/3 as its children, 4/5 under 2, 6/7 under 3), preorder visits 1, 2, 4, 5, 3, 6, 7.",
};

const inorderVariant: TopicVariant = {
  id: "inorder",
  label: "Inorder",
  fileName: FILE_NAME,
  code: inorderCode,
  pipeline: { c: buildInorderTrace("c"), cpp: buildInorderTrace("cpp"), java: buildInorderTrace("java"), python: buildInorderTrace("python") },
  problemStatement:
    "Given a binary tree, visit every node in Inorder: the entire left subtree first, then the root, then the entire right subtree. For the same example tree, inorder visits 4, 2, 5, 1, 6, 3, 7. On a Binary Search Tree specifically, inorder traversal always visits nodes in sorted ascending order.",
};

const postorderVariant: TopicVariant = {
  id: "postorder",
  label: "Postorder",
  fileName: FILE_NAME,
  code: postorderCode,
  pipeline: { c: buildPostorderTrace("c"), cpp: buildPostorderTrace("cpp"), java: buildPostorderTrace("java"), python: buildPostorderTrace("python") },
  problemStatement:
    "Given a binary tree, visit every node in Postorder: the entire left subtree first, then the entire right subtree, then the root last. For the same example tree, postorder visits 4, 5, 2, 6, 7, 3, 1. Because every node's children are fully processed before the node itself, postorder is the traversal used to safely delete or free a whole tree.",
};

const quizFor = () => [
  {
    question: "What single thing distinguishes preorder, inorder, and postorder from one another?",
    options: [
      "Only WHEN the current node's own value is printed/visited relative to its two recursive calls: before both (preorder), between them (inorder), or after both (postorder)",
      "They visit the nodes in a completely different ORDER of recursive calls (left-right vs right-left)",
      "Preorder only works on balanced trees",
      "Postorder skips leaf nodes entirely",
    ],
    answerIndex: 0,
    explanation: "All three traversals recurse left then right in exactly the same order; the only code difference is the position of the 'visit this node' line relative to the two recursive calls.",
  },
  {
    question: "For the tree with root 1, left child 2, right child 3 (2 has children 4 and 5; 3 has children 6 and 7), what does PREORDER visit?",
    options: ["1, 2, 4, 5, 3, 6, 7", "4, 2, 5, 1, 6, 3, 7", "4, 5, 2, 6, 7, 3, 1", "1, 3, 7, 6, 2, 5, 4"],
    answerIndex: 0,
    explanation: "Preorder visits root first, so 1 is printed immediately, then the entire left subtree (2, 4, 5), then the entire right subtree (3, 6, 7).",
  },
  {
    question: "Why does an INORDER traversal of a Binary Search Tree always produce the values in sorted ascending order?",
    options: [
      "Because a BST guarantees everything in a node's left subtree is smaller and everything in its right subtree is larger, visiting left-root-right at every level naturally walks the values from smallest to largest",
      "It's a coincidence specific to small trees",
      "Inorder traversal re-sorts the values as it goes",
      "It only works if the tree happens to already be sorted",
    ],
    answerIndex: 0,
    explanation: "This is exactly why inorder is the traversal paired with BSTs, it's a direct consequence of the left-smaller/right-larger ordering invariant.",
  },
  {
    question: "Why is POSTORDER the traversal used to safely delete an entire tree node by node?",
    options: [
      "Because both of a node's children are fully visited (and can be freed) before the node itself, so a parent is never freed while its children still need to be reached",
      "Postorder is simply the fastest of the three",
      "Postorder visits the root first, so it can mark the whole tree for deletion upfront",
      "There is no real reason, any traversal works equally well for deletion",
    ],
    answerIndex: 0,
    explanation: "Freeing a node before its children have been freed would leak memory (the children would become unreachable); postorder's left-right-root order guarantees children are always handled first.",
  },
  {
    question: "Which traversal is used to clone (make a deep copy of) a tree or to serialize it so it can be rebuilt later?",
    options: [
      "Preorder, since visiting the root FIRST means you can recreate a node and immediately know where to attach its (not-yet-visited) children",
      "Inorder, since it produces sorted order",
      "Postorder, for the same reason it's used for deletion",
      "None of them can be used for cloning",
    ],
    answerIndex: 0,
    explanation: "Preorder's root-first order matches how you'd naturally rebuild a tree top-down: create the root, then recursively build its left and right subtrees from the next values in the sequence.",
  },
  {
    question: "In the recursive implementation shown here, what happens when `root` is NULL?",
    options: [
      "The base-case check (`if (root == NULL) return;`) fires immediately, the call does nothing and returns right away, without printing anything or recursing further",
      "The program crashes",
      "It prints a placeholder value like 0",
      "It restarts the traversal from the top-level root",
    ],
    answerIndex: 0,
    explanation: "Every real node's left/right pointer that doesn't exist is NULL, and the function is called on it anyway, the NULL check is exactly what stops the recursion from going past the leaves.",
  },
];

const matchFor = () => [
  { id: "preorder", term: "Preorder", definition: "Root, then left subtree, then right subtree" },
  { id: "inorder", term: "Inorder", definition: "Left subtree, then root, then right subtree, sorted order on a BST" },
  { id: "postorder", term: "Postorder", definition: "Left subtree, then right subtree, then root, used for safe deletion" },
  { id: "basecase", term: "Base case (root == NULL)", definition: "Stops the recursion at a non-existent child, returns immediately" },
  { id: "dfs", term: "Depth-first", definition: "All three traversals go as deep as possible down one side before backtracking" },
];

export const treeTraversalsContent: TopicContent = {
  fileName: FILE_NAME,
  code: preorderCode,
  pipeline: { c: buildPreorderTrace("c"), cpp: buildPreorderTrace("cpp"), java: buildPreorderTrace("java"), python: buildPreorderTrace("python") },
  variants: [preorderVariant, inorderVariant, postorderVariant],

  quiz: { c: quizFor(), cpp: quizFor(), java: quizFor(), python: quizFor() },
  match: { c: matchFor(), cpp: matchFor(), java: matchFor(), python: matchFor() },

  complexity: {
    time: "O(n)",
    space: "O(h)",
    explanation:
      "Every traversal visits each of the n nodes in the tree exactly once, doing O(1) work per node (one comparison against NULL, and at most one print), so the total time is O(n) regardless of which of the three orders is used. The space cost comes entirely from the call stack: each recursive call stays on the stack until both of its recursive children return, so the maximum stack depth equals the tree's height h, not the number of nodes n. For a balanced tree h = O(log n), but for a completely skewed tree (every node has only one child) h = O(n), so the space bound is stated in terms of h, not assumed to be log n.",
    proof:
      "Let n be the number of nodes and h the height of the tree. Each call to preorder/inorder/postorder does a constant amount of work: one NULL check, and (if not NULL) one print plus two recursive calls which are themselves counted separately. Since the function is called exactly once per node (the NULL checks on non-existent children are O(1) extra calls, at most n+1 of them for a tree with n real nodes), total work is O(n) + O(n) = O(n).\n\n" +
      "Space: the recursion uses the call stack, not any auxiliary data structure. At any instant, the stack holds exactly the chain of ancestor calls currently 'open' (entered but not yet returned), which is at most one call per level of the tree from the root down to whichever leaf is currently deepest in the active call chain. That maximum chain length is, by definition, the tree's height h, so the space used is O(h).\n\n" +
      "Worst case: a tree where every node has exactly one child (effectively a linked list) has h = n - 1, giving O(n) space. Best case: a perfectly balanced tree has h = floor(log2(n)), giving O(log n) space, as in the 7-node example here (h = 2).",
  },

  referenceTable: {
    c: {
      title: "Traversal Order Comparison",
      columns: ["Traversal", "Visit order", "Result on this tree", "Typical use"],
      rows: [
        ["Preorder", "root, left, right", "1 2 4 5 3 6 7", "Clone/serialize a tree"],
        ["Inorder", "left, root, right", "4 2 5 1 6 3 7", "Sorted output on a BST"],
        ["Postorder", "left, right, root", "4 5 2 6 7 3 1", "Safely delete a tree"],
      ],
    },
    cpp: {
      title: "Traversal Order Comparison",
      columns: ["Traversal", "Visit order", "Result on this tree", "Typical use"],
      rows: [
        ["Preorder", "root, left, right", "1 2 4 5 3 6 7", "Clone/serialize a tree"],
        ["Inorder", "left, root, right", "4 2 5 1 6 3 7", "Sorted output on a BST"],
        ["Postorder", "left, right, root", "4 5 2 6 7 3 1", "Safely delete a tree"],
      ],
    },
    java: {
      title: "Traversal Order Comparison",
      columns: ["Traversal", "Visit order", "Result on this tree", "Typical use"],
      rows: [
        ["Preorder", "root, left, right", "1 2 4 5 3 6 7", "Clone/serialize a tree"],
        ["Inorder", "left, root, right", "4 2 5 1 6 3 7", "Sorted output on a BST"],
        ["Postorder", "left, right, root", "4 5 2 6 7 3 1", "Safely delete a tree"],
      ],
    },
    python: {
      title: "Traversal Order Comparison",
      columns: ["Traversal", "Visit order", "Result on this tree", "Typical use"],
      rows: [
        ["Preorder", "root, left, right", "1 2 4 5 3 6 7", "Clone/serialize a tree"],
        ["Inorder", "left, root, right", "4 2 5 1 6 3 7", "Sorted output on a BST"],
        ["Postorder", "left, right, root", "4 5 2 6 7 3 1", "Safely delete a tree"],
      ],
    },
  },
};
