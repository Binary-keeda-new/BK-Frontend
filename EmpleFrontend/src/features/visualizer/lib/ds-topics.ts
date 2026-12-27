import type { Topic } from "@/features/visualizer/lib/topics";

export interface DataStructureSection {
  slug: string;
  title: string;
  description: string;
  dotColor: string;
  concepts: Topic[];
}

export const dataStructureSections: DataStructureSection[] = [
  {
    slug: "arrays",
    title: "Arrays",
    description: "Contiguous, index-based storage, the foundation every other structure builds on.",
    dotColor: "#e8603c",
    concepts: [
      {
        slug: "memory-representation",
        title: "Memory Representation",
        description: "How 1-D and 2-D arrays are laid out in memory, row-major vs column-major, with a quiz.",
        dotColor: "#e8603c",
        implemented: true,
      },
      {
        slug: "all-operations",
        title: "Basic Operations",
        description: "Traverse, search, insert, and delete on a fixed-size array.",
        dotColor: "#e8603c",
        implemented: true,
      },
      {
        slug: "sum-of-array",
        title: "Sum of Array",
        description: "Accumulate every element into a running total in one pass.",
        dotColor: "#e8603c",
        implemented: true,
      },
      {
        slug: "max-min-in-array",
        title: "Max and Min in Array",
        description: "Track the largest and smallest element while scanning once.",
        dotColor: "#e8603c",
        implemented: true,
      },
      {
        slug: "second-largest",
        title: "Second Largest",
        description: "Find the runner-up element without fully sorting the array.",
        dotColor: "#e8603c",
        implemented: true,
      },
      {
        slug: "reverse-array",
        title: "Reverse an Array",
        description: "Flip the array in place with the two-pointer technique.",
        dotColor: "#e8603c",
        implemented: true,
      },
      {
        slug: "bubble-sort",
        title: "Bubble Sort",
        description: "Repeatedly swap adjacent out-of-order pairs until the array is sorted.",
        dotColor: "#e8603c",
        implemented: true,
      },
      {
        slug: "selection-sort",
        title: "Selection Sort",
        description: "Repeatedly select the minimum of the unsorted remainder and swap it into place.",
        dotColor: "#e8603c",
        implemented: true,
      },
      {
        slug: "insertion-sort",
        title: "Insertion Sort",
        description: "Grow a sorted prefix one element at a time, shifting larger values right.",
        dotColor: "#e8603c",
        implemented: true,
      },
    ],
  },
  {
    slug: "strings",
    title: "Strings",
    description: "Character sequences, and the classic interview problems built on them.",
    dotColor: "#f472b6",
    concepts: [
      {
        slug: "all-operations",
        title: "Basic Operations",
        description: "Length, concatenation, indexing, and substring access.",
        dotColor: "#f472b6",
        implemented: true,
      },
      {
        slug: "vowels-in-string",
        title: "Vowels in a String",
        description: "Scan a string and count how many characters are vowels.",
        dotColor: "#f472b6",
        implemented: true,
      },
      {
        slug: "palindrome",
        title: "Palindrome Check",
        description: "Compare characters from both ends inward to detect symmetry.",
        dotColor: "#f472b6",
        implemented: true,
      },
      {
        slug: "anagram",
        title: "Anagram Check",
        description: "Decide whether two strings are rearrangements of each other.",
        dotColor: "#f472b6",
        implemented: true,
      },
      {
        slug: "reverse-string",
        title: "Reverse a String",
        description: "Flip a string's characters using the two-pointer technique.",
        dotColor: "#f472b6",
        implemented: true,
      },
    ],
  },
  {
    slug: "hashing",
    title: "Hashing",
    description: "Near O(1) lookups by mapping keys to buckets via a hash function.",
    dotColor: "#a78bfa",
    concepts: [
      {
        slug: "concepts",
        title: "Hashing Concepts",
        description: "What hashing is, why we need it, and how to avoid collisions, with a quiz.",
        dotColor: "#a78bfa",
        implemented: true,
      },
      {
        slug: "all-operations",
        title: "Basic Operations",
        description: "Insert, lookup, update, and delete in a hash map.",
        dotColor: "#a78bfa",
        implemented: true,
      },
      {
        slug: "two-sum",
        title: "2 Sum Problem",
        description: "Find a pair that adds up to a target using a single hash pass.",
        dotColor: "#a78bfa",
        implemented: true,
      },
    ],
  },
  {
    slug: "linked-list",
    title: "Linked List",
    description: "Nodes linked by pointers, singly, doubly, and circular variants.",
    dotColor: "#38bdf8",
    concepts: [
      {
        slug: "singly-linked-list",
        title: "Singly Linked List",
        description: "One-way chain of nodes, theory, diagrams, and a quiz.",
        dotColor: "#38bdf8",
        implemented: true,
      },
      {
        slug: "doubly-linked-list",
        title: "Doubly Linked List",
        description: "Nodes with next and prev pointers, theory, diagrams, and a quiz.",
        dotColor: "#38bdf8",
        implemented: true,
      },
      {
        slug: "circular-linked-list",
        title: "Circular Linked List",
        description: "The last node loops back to the head, theory, diagrams, and a quiz.",
        dotColor: "#38bdf8",
        implemented: true,
      },
      {
        slug: "header-linked-list",
        title: "Header Linked List",
        description: "A dummy header node up front simplifies every edge case, with a quiz.",
        dotColor: "#38bdf8",
        implemented: true,
      },
      {
        slug: "sentinel-node",
        title: "Sentinel Node",
        description: "A dummy node that erases null checks at the boundaries, with a quiz.",
        dotColor: "#38bdf8",
        implemented: true,
      },
      {
        slug: "skip-list",
        title: "Skip List",
        description: "Layered express lanes over a sorted list for O(log n) search, with a quiz.",
        dotColor: "#38bdf8",
        implemented: true,
      },
      {
        slug: "generalized-linked-list",
        title: "Generalized Linked List",
        description: "Nodes that can themselves be sub-lists, used for nested structures, with a quiz.",
        dotColor: "#38bdf8",
        implemented: true,
      },
      {
        slug: "all-operations",
        title: "Basic Operations",
        description: "Insert, delete, and traverse across singly, doubly, and circular lists.",
        dotColor: "#38bdf8",
        implemented: true,
      },
      {
        slug: "merge-two-linked-lists",
        title: "Merge Two Linked Lists",
        description: "Weave two sorted lists together into one sorted list.",
        dotColor: "#38bdf8",
        implemented: true,
      },
      {
        slug: "middle-element",
        title: "Middle Element",
        description: "Find the middle node in one pass with slow and fast pointers.",
        dotColor: "#38bdf8",
        implemented: true,
      },
      {
        slug: "reverse-list",
        title: "Reverse a Linked List",
        description: "Flip every next pointer so the list runs the other way.",
        dotColor: "#38bdf8",
        implemented: true,
      },
      {
        slug: "loop-detection",
        title: "Loop in a Linked List",
        description: "Detect a cycle using Floyd's slow and fast pointer technique.",
        dotColor: "#38bdf8",
        implemented: true,
      },
      {
        slug: "polynomial-sum",
        title: "Polynomial Addition",
        description: "Add two polynomials represented as linked lists of (coefficient, exponent) terms.",
        dotColor: "#38bdf8",
        implemented: true,
      },
    ],
  },
  {
    slug: "stack",
    title: "Stack",
    description: "Last in, first out, push and pop from a single open end.",
    dotColor: "#4ade80",
    concepts: [
      {
        slug: "concepts",
        title: "Basic Concepts",
        description: "What a stack is, array vs linked-list implementation, and applications including DFS.",
        dotColor: "#4ade80",
        implemented: true,
      },
      {
        slug: "all-operations",
        title: "Basic Operations",
        description: "Push, pop, peek, and check empty on a stack.",
        dotColor: "#4ade80",
        implemented: true,
      },
      {
        slug: "stack-using-queue",
        title: "Stack Using Queue",
        description: "Simulate LIFO behavior using only queue operations.",
        dotColor: "#4ade80",
        implemented: true,
      },
      {
        slug: "infix-to-postfix",
        title: "Infix to Postfix",
        description: "Convert an expression to postfix notation using an operator stack.",
        dotColor: "#4ade80",
        implemented: true,
      },
      {
        slug: "infix-to-prefix",
        title: "Infix to Prefix",
        description: "Convert an expression to prefix notation by reversing and converting.",
        dotColor: "#4ade80",
        implemented: true,
      },
      {
        slug: "expression-evaluation",
        title: "Expression Evaluation",
        description: "Evaluate a postfix expression using an operand stack.",
        dotColor: "#4ade80",
        implemented: true,
      },
    ],
  },
  {
    slug: "queue",
    title: "Queue",
    description: "First in, first out, enqueue at the back, dequeue from the front.",
    dotColor: "#facc15",
    concepts: [
      {
        slug: "concepts",
        title: "Basic Concepts",
        description: "Array vs linked-list implementation, circular queue, deque, priority queue, and applications including BFS.",
        dotColor: "#facc15",
        implemented: true,
      },
      {
        slug: "all-operations",
        title: "Basic Operations",
        description: "Enqueue, dequeue, and peek on a queue.",
        dotColor: "#facc15",
        implemented: true,
      },
      {
        slug: "job-scheduling",
        title: "Job Scheduling using Queue",
        description: "Simulate Round Robin CPU scheduling with a ready queue of jobs.",
        dotColor: "#facc15",
        implemented: true,
      },
    ],
  },
  {
    slug: "tree",
    title: "Tree",
    description: "Hierarchical nodes, traversals, binary search trees, and heaps.",
    dotColor: "#2dd4bf",
    concepts: [
      {
        slug: "concepts",
        title: "Tree Concepts",
        description: "What a tree is, the major types (binary, BST, heap, trie, B-Tree), and real applications.",
        dotColor: "#2dd4bf",
        implemented: true,
      },
      {
        slug: "minimum-spanning-tree",
        title: "Minimum Spanning Tree",
        description: "Build an MST with Kruskal's or Prim's algorithm, switch between them via a dropdown.",
        dotColor: "#2dd4bf",
        implemented: true,
      },
      {
        slug: "tree-traversals",
        title: "Pre / In / Post Order",
        description: "The three classic depth-first traversals of a binary tree.",
        dotColor: "#2dd4bf",
        implemented: true,
      },
      {
        slug: "level-order-traversal",
        title: "Level Order Traversal",
        description: "Visit a tree breadth-first, level by level, using a queue.",
        dotColor: "#2dd4bf",
        implemented: true,
      },
      {
        slug: "bst-operations",
        title: "BST Operations",
        description: "Insert, search, and delete while keeping the BST ordering invariant.",
        dotColor: "#2dd4bf",
        implemented: true,
      },
      {
        slug: "heap-operations",
        title: "Heap Operations",
        description: "Insert and extract the min/max while keeping the heap shape and order.",
        dotColor: "#2dd4bf",
        implemented: true,
      },
    ],
  },
  {
    slug: "graph",
    title: "Graph",
    description: "Vertices and edges, how to represent and traverse connected data.",
    dotColor: "#fb7185",
    concepts: [
      {
        slug: "concepts",
        title: "Graph Concepts",
        description: "What a graph is, directed/undirected, weighted/unweighted, cycles, and applications.",
        dotColor: "#fb7185",
        implemented: true,
      },
      {
        slug: "bfs",
        title: "Breadth-First Search",
        description: "Explore a graph level by level using a queue.",
        dotColor: "#fb7185",
        implemented: true,
      },
      {
        slug: "dfs",
        title: "Depth-First Search",
        description: "Explore a graph by going as deep as possible before backtracking.",
        dotColor: "#fb7185",
        implemented: true,
      },
      {
        slug: "topological-sort",
        title: "Topological Sort",
        description: "Order vertices of a DAG so every edge points forward.",
        dotColor: "#fb7185",
        implemented: true,
      },
      {
        slug: "adjacency-matrix",
        title: "Adjacency Matrix",
        description: "Represent a graph's edges as a 2D grid of 0s and 1s.",
        dotColor: "#fb7185",
        implemented: true,
      },
      {
        slug: "adjacency-list",
        title: "Adjacency List",
        description: "Represent a graph's edges as a list of neighbors per vertex.",
        dotColor: "#fb7185",
        implemented: true,
      },
    ],
  },
];

export function getDataStructure(slug: string): DataStructureSection | undefined {
  return dataStructureSections.find((d) => d.slug === slug);
}

export function getDsConcept(dsSlug: string, conceptSlug: string): Topic | undefined {
  return getDataStructure(dsSlug)?.concepts.find((c) => c.slug === conceptSlug);
}

export function getAdjacentDsConcepts(dsSlug: string, conceptSlug: string) {
  const concepts = getDataStructure(dsSlug)?.concepts ?? [];
  const idx = concepts.findIndex((c) => c.slug === conceptSlug);
  return {
    prev: idx > 0 ? concepts[idx - 1] : undefined,
    next: idx >= 0 && idx < concepts.length - 1 ? concepts[idx + 1] : undefined,
  };
}
