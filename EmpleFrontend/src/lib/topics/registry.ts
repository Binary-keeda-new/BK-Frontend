import type { TopicCategory } from "@/lib/engine/types";

export interface TopicNavEntry {
  slug: string;
  name: string;
  short: string;
  category: TopicCategory;
  color: string;
  status: "ready" | "coming-soon";
}

export const DATA_STRUCTURE_TOPICS: TopicNavEntry[] = [
  { slug: "array", name: "Array", short: "Insert, delete, update, shift.", category: "data-structure", color: "accent-cyan", status: "ready" },
  { slug: "string", name: "String", short: "Character access & mutation.", category: "data-structure", color: "accent-pink", status: "ready" },
  { slug: "linked-list", name: "Linked List", short: "Singly, doubly & circular.", category: "data-structure", color: "accent-purple", status: "ready" },
  { slug: "stack", name: "Stack", short: "LIFO push & pop.", category: "data-structure", color: "accent-orange", status: "ready" },
  { slug: "queue", name: "Queue", short: "FIFO enqueue & dequeue.", category: "data-structure", color: "accent-green", status: "ready" },
  { slug: "bst", name: "Binary Search Tree", short: "Insert, search, delete, traverse.", category: "data-structure", color: "accent-blue", status: "ready" },
  { slug: "heap", name: "Heap", short: "Min/max heap operations.", category: "data-structure", color: "accent-yellow", status: "ready" },
  { slug: "graph", name: "Graph", short: "BFS & DFS traversal.", category: "data-structure", color: "accent-cyan", status: "ready" },
  { slug: "red-black-tree", name: "Red-Black Tree", short: "Self-balancing BST.", category: "data-structure", color: "accent-red", status: "ready" },
  { slug: "segment-tree", name: "Segment Tree", short: "Range sum queries & updates.", category: "data-structure", color: "accent-purple", status: "ready" },

  // Tree algorithms
  { slug: "level-order-spiral", name: "Spiral Level Order Traversal", short: "Zigzag, level by level.", category: "tree-algorithms", color: "accent-cyan", status: "ready" },
  { slug: "tree-height", name: "Height of a Tree", short: "Longest root-to-leaf path.", category: "tree-algorithms", color: "accent-green", status: "ready" },
  { slug: "tree-diameter", name: "Diameter of a Tree", short: "Longest path between any two nodes.", category: "tree-algorithms", color: "accent-pink", status: "ready" },
  { slug: "lca-tree", name: "Lowest Common Ancestor", short: "Where two nodes' paths meet.", category: "tree-algorithms", color: "accent-purple", status: "ready" },
  { slug: "kth-smallest-bst", name: "Kth Smallest Element in a BST", short: "Inorder traversal, counted.", category: "tree-algorithms", color: "accent-orange", status: "ready" },
  { slug: "merge-two-bst", name: "Merge Two BSTs", short: "Combine into one sorted sequence.", category: "tree-algorithms", color: "accent-yellow", status: "ready" },
  { slug: "balanced-bst", name: "Balanced BST", short: "Check height-balance, or build one.", category: "tree-algorithms", color: "accent-red", status: "ready" },

  // Heap algorithms
  { slug: "merge-k-sorted-arrays", name: "Merge K Sorted Arrays", short: "A min-heap across k lists.", category: "heap-algorithms", color: "accent-cyan", status: "ready" },

  // Graph algorithms
  { slug: "cycle-detection-graph", name: "Cycle Detection in a Graph", short: "Directed & undirected, both ways.", category: "graph-algorithms", color: "accent-blue", status: "ready" },
  { slug: "dijkstra", name: "Dijkstra's Algorithm", short: "Shortest paths, non-negative weights.", category: "graph-algorithms", color: "accent-green", status: "ready" },
  { slug: "bellman-ford", name: "Bellman-Ford Algorithm", short: "Shortest paths with negative edges.", category: "graph-algorithms", color: "accent-pink", status: "ready" },
  { slug: "floyd-warshall", name: "Floyd-Warshall Algorithm", short: "All-pairs shortest paths.", category: "graph-algorithms", color: "accent-purple", status: "ready" },
  { slug: "mst-prim-kruskal", name: "Minimum Spanning Tree", short: "Prim's and Kruskal's, side by side.", category: "graph-algorithms", color: "accent-orange", status: "ready" },
  { slug: "rotten-oranges", name: "Rotten Oranges", short: "Multi-source BFS spreading in time.", category: "graph-algorithms", color: "accent-yellow", status: "ready" },
];

export const ALGORITHM_TOPICS: TopicNavEntry[] = [
  { slug: "sliding-window", name: "Sliding Window", short: "Fixed-size window sums.", category: "algorithm-technique", color: "accent-cyan", status: "ready" },
  { slug: "prefix-sum", name: "Prefix Sum", short: "Range sums in O(1).", category: "algorithm-technique", color: "accent-green", status: "ready" },
  { slug: "kadane", name: "Kadane's Algorithm", short: "Maximum subarray sum.", category: "algorithm-technique", color: "accent-pink", status: "ready" },
  { slug: "binary-search", name: "Binary Search", short: "Search a sorted array.", category: "searching", color: "accent-blue", status: "ready" },
  { slug: "bubble-sort", name: "Bubble Sort", short: "Adjacent compare & swap.", category: "sorting", color: "accent-orange", status: "ready" },
  { slug: "insertion-sort", name: "Insertion Sort", short: "Build a sorted prefix.", category: "sorting", color: "accent-purple", status: "ready" },
  { slug: "selection-sort", name: "Selection Sort", short: "Repeated minimum selection.", category: "sorting", color: "accent-cyan", status: "ready" },
  { slug: "merge-sort", name: "Merge Sort", short: "Divide, sort, merge.", category: "sorting", color: "accent-green", status: "ready" },
  { slug: "quick-sort", name: "Quick Sort", short: "Partition around a pivot.", category: "sorting", color: "accent-pink", status: "ready" },
  { slug: "radix-sort", name: "Radix Sort", short: "Digit-by-digit bucketing.", category: "sorting", color: "accent-yellow", status: "ready" },
  { slug: "heap-sort", name: "Heap Sort", short: "Heapify & extract.", category: "sorting", color: "accent-red", status: "ready" },

  // Hashing
  { slug: "hashing", name: "Hashing", short: "O(1) average lookup with a hash table.", category: "hashing", color: "accent-cyan", status: "ready" },

  // Bit manipulation
  { slug: "count-set-bits", name: "Count Set Bits", short: "How many 1-bits in a number.", category: "bit-manipulation", color: "accent-blue", status: "ready" },
  { slug: "decimal-binary-conversion", name: "Decimal ↔ Binary", short: "Convert between number bases.", category: "bit-manipulation", color: "accent-green", status: "ready" },
  { slug: "rightmost-set-bit", name: "Rightmost Set Bit", short: "Isolate the lowest 1-bit.", category: "bit-manipulation", color: "accent-pink", status: "ready" },
  { slug: "kth-bit-check", name: "Kth Bit Check", short: "Is a specific bit set or not?", category: "bit-manipulation", color: "accent-purple", status: "ready" },
  { slug: "toggle-bits-range", name: "Toggle Bits in a Range", short: "Flip every bit between two positions.", category: "bit-manipulation", color: "accent-orange", status: "ready" },
  { slug: "subsets-bitwise", name: "Generate Subsets (Bitwise)", short: "Every subset via a bitmask.", category: "bit-manipulation", color: "accent-yellow", status: "ready" },

  // Matrix
  { slug: "matrix-operations", name: "Matrix Operations", short: "Insert, delete, update in 2D.", category: "matrix", color: "accent-cyan", status: "ready" },
  { slug: "rotate-matrix-90", name: "Rotate Image by 90°", short: "In-place matrix rotation.", category: "matrix", color: "accent-red", status: "ready" },

  // Array problems
  { slug: "missing-number", name: "Find the Missing Number", short: "One number missing from 1..n.", category: "array-problems", color: "accent-blue", status: "ready" },
  { slug: "two-missing-numbers", name: "Find Two Missing Numbers", short: "Two numbers missing from 1..n.", category: "array-problems", color: "accent-green", status: "ready" },
  { slug: "primes-in-range", name: "Primes in a Range", short: "Sieve out every prime in [L, R].", category: "array-problems", color: "accent-pink", status: "ready" },
  { slug: "stock-buy-sell", name: "Best Time to Buy & Sell Stock", short: "Max profit from one trade.", category: "array-problems", color: "accent-yellow", status: "ready" },
  { slug: "remove-duplicates-sorted-array", name: "Remove Duplicates (Sorted Array)", short: "Two pointers, in place.", category: "array-problems", color: "accent-purple", status: "ready" },
  { slug: "sort-012", name: "Sort an Array of 0s, 1s, 2s", short: "Dutch National Flag partition.", category: "array-problems", color: "accent-orange", status: "ready" },
  { slug: "majority-element", name: "Majority Element", short: "Boyer-Moore voting in one pass.", category: "array-problems", color: "accent-cyan", status: "ready" },
  { slug: "trapping-rain-water", name: "Trapping Rain Water", short: "Water trapped between bars.", category: "array-problems", color: "accent-blue", status: "ready" },
  { slug: "max-circular-subarray", name: "Maximum Circular Subarray Sum", short: "Kadane's, wrapped around.", category: "array-problems", color: "accent-green", status: "ready" },
  { slug: "merge-intervals", name: "Merge Overlapping Intervals", short: "Collapse touching ranges.", category: "array-problems", color: "accent-pink", status: "ready" },
  { slug: "merge-sorted-arrays-inplace", name: "Merge Two Sorted Arrays (No Extra Space)", short: "In-place gap-method merge.", category: "array-problems", color: "accent-purple", status: "ready" },
  { slug: "check-anagram", name: "Check for Anagram", short: "Same letters, different order.", category: "array-problems", color: "accent-orange", status: "ready" },
  { slug: "two-sum", name: "Two Sum", short: "Find a pair that adds to a target.", category: "array-problems", color: "accent-yellow", status: "ready" },
  { slug: "three-sum", name: "3Sum", short: "Find a triplet that sums to zero.", category: "array-problems", color: "accent-cyan", status: "ready" },
  { slug: "group-anagrams", name: "Group Anagrams", short: "Bucket words by sorted signature.", category: "array-problems", color: "accent-blue", status: "ready" },
  { slug: "single-element-sorted-array", name: "Single Element in a Sorted Array", short: "Everything else appears twice.", category: "searching", color: "accent-green", status: "ready" },
  { slug: "median-two-sorted-arrays", name: "Median of Two Sorted Arrays", short: "Binary search on the partition.", category: "searching", color: "accent-pink", status: "ready" },
  { slug: "allocate-min-pages", name: "Allocate Minimum Number of Pages", short: "Binary search on the answer.", category: "searching", color: "accent-purple", status: "ready" },

  // Linked list algorithms
  { slug: "sort-linked-list-012", name: "Sort a Linked List of 0s, 1s, 2s", short: "Partition a list in one pass.", category: "linked-list-algo", color: "accent-orange", status: "ready" },
  { slug: "detect-remove-loop-ll", name: "Detect & Remove a Loop in a Linked List", short: "Floyd's cycle detection.", category: "linked-list-algo", color: "accent-yellow", status: "ready" },

  // Stack & queue algorithms
  { slug: "valid-parentheses", name: "Valid Parentheses", short: "Balanced brackets via a stack.", category: "stack-queue-algo", color: "accent-cyan", status: "ready" },
  { slug: "stock-span", name: "Stock Span Problem", short: "Consecutive days ≤ today's price.", category: "stack-queue-algo", color: "accent-blue", status: "ready" },
  { slug: "largest-histogram-area", name: "Largest Rectangle in a Histogram", short: "Monotonic stack, bar by bar.", category: "stack-queue-algo", color: "accent-green", status: "ready" },
  { slug: "stack-queue-interconversion", name: "Stack Using Queue & Vice Versa", short: "Rebuild one from the other.", category: "stack-queue-algo", color: "accent-pink", status: "ready" },

  // Dynamic programming
  { slug: "min-coins", name: "Minimum Coins (Coin Change)", short: "Fewest coins to make an amount.", category: "dynamic-programming", color: "accent-red", status: "ready" },
  { slug: "lcs", name: "Longest Common Subsequence", short: "Shared order, not contiguity.", category: "dynamic-programming", color: "accent-cyan", status: "ready" },
  { slug: "knapsack-01", name: "0/1 Knapsack", short: "Take it or leave it, under a weight cap.", category: "dynamic-programming", color: "accent-blue", status: "ready" },
  { slug: "edit-distance", name: "Edit Distance", short: "Fewest edits to transform one string to another.", category: "dynamic-programming", color: "accent-green", status: "ready" },
  { slug: "palindromic-partitioning", name: "Palindromic Partitioning", short: "Fewest cuts into all-palindrome pieces.", category: "dynamic-programming", color: "accent-pink", status: "ready" },

  // Greedy
  { slug: "job-sequencing", name: "Job Sequencing", short: "Maximize profit under deadlines.", category: "greedy-algorithms", color: "accent-purple", status: "ready" },
];

export const BASICS_TOPICS: TopicNavEntry[] = [
  { slug: "hello-world", name: "Hello World", short: "Your first program, in 4 languages.", category: "basics", color: "accent-cyan", status: "ready" },
  { slug: "program-flow", name: "Program Flow", short: "How statements execute top to bottom.", category: "basics", color: "accent-green", status: "ready" },
  { slug: "call-by-value-reference", name: "Call by Value & Reference", short: "Copies vs. shared access.", category: "basics", color: "accent-purple", status: "ready" },
  { slug: "pointers", name: "Pointers", short: "Variables that hold addresses.", category: "basics", color: "accent-orange", status: "ready" },
  { slug: "recursion", name: "Recursion", short: "Functions that call themselves.", category: "basics", color: "accent-pink", status: "ready" },
  { slug: "loops", name: "Loops", short: "Repeating work with for & while.", category: "basics", color: "accent-blue", status: "ready" },
  { slug: "branching", name: "Branching", short: "if / else / switch decisions.", category: "basics", color: "accent-yellow", status: "ready" },
  { slug: "error-types", name: "Types of Errors", short: "Syntax, runtime & logical bugs.", category: "basics", color: "accent-red", status: "ready" },
  { slug: "factorial", name: "Factorial", short: "Recursive vs. iterative, side by side.", category: "basics", color: "accent-cyan", status: "ready" },
  { slug: "fibonacci", name: "Fibonacci Number", short: "Build the sequence term by term.", category: "basics", color: "accent-green", status: "ready" },
  { slug: "prime-number", name: "Prime Number", short: "Check primality by trial division.", category: "basics", color: "accent-purple", status: "ready" },
  { slug: "armstrong-number", name: "Armstrong Number", short: "Digits raised to their own count.", category: "basics", color: "accent-orange", status: "ready" },
  { slug: "switch-case", name: "Switch Case", short: "Multi-way branching on one value.", category: "basics", color: "accent-blue", status: "ready" },
  { slug: "odd-numbers-range", name: "Odd Numbers in a Range", short: "Filter a range while you print it.", category: "basics", color: "accent-pink", status: "ready" },
  { slug: "vowels-in-string", name: "Vowels in a String", short: "Scan text, print the vowels found.", category: "basics", color: "accent-yellow", status: "ready" },
];

export const ALL_TOPICS = [...BASICS_TOPICS, ...DATA_STRUCTURE_TOPICS, ...ALGORITHM_TOPICS];

export function findTopic(slug: string): TopicNavEntry | undefined {
  return ALL_TOPICS.find((t) => t.slug === slug);
}

const DATA_STRUCTURE_CATEGORIES = new Set([
  "data-structure",
  "tree-algorithms",
  "heap-algorithms",
  "graph-algorithms",
]);

/** Emple mounts the Visualizer under this prefix (mentor source serves from "/"). */
export const VISUALIZER_BASE = "/user/visualizer";

export function topicBasePath(t: TopicNavEntry): string {
  if (DATA_STRUCTURE_CATEGORIES.has(t.category)) return `${VISUALIZER_BASE}/data-structures`;
  if (t.category === "basics") return `${VISUALIZER_BASE}/basics`;
  return `${VISUALIZER_BASE}/algorithms`;
}
