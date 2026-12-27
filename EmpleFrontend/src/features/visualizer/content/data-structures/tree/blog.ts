import type { QuizQuestion } from "@/features/visualizer/lib/content-types";

export const treeConceptsQuiz: QuizQuestion[] = [
  {
    question: "In tree terminology, what is the 'root'?",
    options: [
      "The single topmost node with no parent, every other node is reachable from it",
      "Any node with no children",
      "The node with the largest value",
      "Any node at the deepest level",
    ],
    answerIndex: 0,
    explanation: "A tree has exactly one root, the starting point every traversal begins from; a node with no children is a leaf, not necessarily the root.",
  },
  {
    question: "What distinguishes a General Tree from a Binary Tree?",
    options: [
      "A general tree allows any number of children per node; a binary tree restricts every node to at most 2 children",
      "A general tree must be perfectly balanced; a binary tree does not",
      "A binary tree can only store numbers",
      "There is no real difference",
    ],
    answerIndex: 0,
    explanation: "File systems (a folder can have any number of files/subfolders) are naturally general trees; binary trees deliberately cap the branching factor at 2, which is what makes BSTs and heaps possible.",
  },
  {
    question: "What is the defining ordering property of a Binary Search Tree (BST)?",
    options: [
      "For every node, all values in its left subtree are smaller, and all values in its right subtree are larger",
      "Every level must be completely filled",
      "The tree must have an odd number of nodes",
      "Children are always stored in insertion order, with no comparison involved",
    ],
    answerIndex: 0,
    explanation: "This left-smaller, right-larger invariant, applied recursively, is exactly what makes search, insert, and delete all O(log n) on a balanced BST, an in-order traversal of a BST always visits nodes in sorted order.",
  },
  {
    question: "What's the difference between a Full, a Complete, and a Perfect binary tree?",
    options: [
      "Full: every node has 0 or 2 children (never exactly 1). Complete: every level is full except possibly the last, which fills left to right. Perfect: every internal node has 2 children AND every leaf is at the same depth",
      "They are three different names for the exact same structure",
      "Full means every node has exactly 1 child",
      "Complete means the tree has no leaves at all",
    ],
    answerIndex: 0,
    explanation: "These are three independent (though related) properties, a perfect tree is always both full and complete, but a complete tree (like a heap's shape) need not be perfect.",
  },
  {
    question: "What invariant must every node in a Min-Heap satisfy?",
    options: [
      "Its value must be less than or equal to both of its children's values",
      "Its value must be greater than both of its children's values",
      "Its left child must always be smaller than its right child",
      "Every node must have exactly one child",
    ],
    answerIndex: 0,
    explanation: "The min-heap property (parent <= children) guarantees the smallest element is always at the root, giving O(1) find-min and O(log n) insert/extract-min, this is exactly what backs a priority queue.",
  },
  {
    question: "Why is a heap typically stored as an array rather than with explicit node pointers?",
    options: [
      "Because a heap is always a complete binary tree, a child's array index can be computed directly from its parent's index (2i+1, 2i+2), no pointers needed",
      "Arrays are required by definition for any tree",
      "Pointers cannot represent parent-child relationships",
      "It's purely a stylistic choice with no actual benefit",
    ],
    answerIndex: 0,
    explanation: "The 'complete tree' shape guarantee is what makes the array-index trick work; a BST, which is NOT generally complete, cannot use this same trick and needs real pointers.",
  },
  {
    question: "What problem does a Trie (prefix tree) solve especially well?",
    options: [
      "Efficiently storing and searching a set of strings by their shared prefixes, e.g. for autocomplete",
      "Storing numbers in sorted order",
      "Finding the shortest path between two graph nodes",
      "Balancing a binary search tree automatically",
    ],
    answerIndex: 0,
    explanation: "Each edge in a trie represents one character; words sharing a prefix share the same path from the root, making prefix search (autocomplete, spell-check) proportional to the word's length, not the dictionary's size.",
  },
  {
    question: "Why do databases and file systems commonly use B-Trees (or B+ Trees) instead of a plain binary search tree?",
    options: [
      "A B-Tree node holds many keys and children (not just 2), keeping the tree very shallow, which minimizes slow disk/page reads, each node read maps to one disk block",
      "B-Trees are always faster in memory than a BST",
      "B-Trees cannot store more than a few hundred keys total",
      "B-Trees eliminate the need for any balancing",
    ],
    answerIndex: 0,
    explanation: "Disk access is orders of magnitude slower than memory access, so minimizing the NUMBER of disk reads (tree height) matters more than minimizing comparisons, a wide, shallow B-Tree does exactly that.",
  },
  {
    question: "What does it mean for a binary search tree to be 'balanced' (e.g. an AVL tree)?",
    options: [
      "The height difference between a node's left and right subtrees is kept small (bounded), guaranteeing O(log n) operations even in the worst case",
      "Every node has exactly the same value",
      "The tree has no root",
      "Balanced trees cannot support insertion or deletion",
    ],
    answerIndex: 0,
    explanation: "An unbalanced BST can degrade to a linked list (O(n) operations) if keys are inserted in sorted order; self-balancing trees like AVL or Red-Black trees rebalance after every insert/delete to keep height O(log n).",
  },
];
