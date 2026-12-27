import type { TopicContent, TopicVariant, VariantInput } from "@/features/visualizer/lib/content-types";
import { heapInsertCodeOf, buildHeapInsertTrace, heapExtractCodeOf, buildHeapExtractTrace, type HeapType } from "@/features/visualizer/lib/heap-operations-trace";

const FILE_NAME = { c: "heap.c", cpp: "heap.cpp", java: "Main.java", python: "heap.py" };

const heapTypeInput: VariantInput[] = [
  {
    type: "select",
    key: "heapType",
    label: "Heap Type",
    defaultValue: "min",
    options: [
      { label: "Min-Heap", value: "min" },
      { label: "Max-Heap", value: "max" },
    ],
  },
];

const insertVariant: TopicVariant = {
  id: "insert",
  label: "Insert",
  fileName: FILE_NAME,
  code: { c: heapInsertCodeOf("c", "min"), cpp: heapInsertCodeOf("cpp", "min"), java: heapInsertCodeOf("java", "min"), python: heapInsertCodeOf("python", "min") },
  pipeline: { c: buildHeapInsertTrace("c", "min"), cpp: buildHeapInsertTrace("cpp", "min"), java: buildHeapInsertTrace("java", "min"), python: buildHeapInsertTrace("python", "min") },
  inputs: heapTypeInput,
  rebuild: (lang, values) => {
    const type = (values.heapType === "max" ? "max" : "min") as HeapType;
    return { code: heapInsertCodeOf(lang, type), pipeline: buildHeapInsertTrace(lang, type) };
  },
  problemStatement:
    "Given the min-heap [1, 3, 2, 7, 8, 4] (stored as a plain array), insert the value 0. Append it at the next free slot, then 'sift up': repeatedly compare it with its parent and swap while it is out of order, until it reaches the root or finds a parent it no longer beats. Switch to Max-Heap to see the same mechanism with every comparison reversed.",
};

const extractVariant: TopicVariant = {
  id: "extract",
  label: "Extract Min/Max",
  fileName: FILE_NAME,
  code: { c: heapExtractCodeOf("c", "min"), cpp: heapExtractCodeOf("cpp", "min"), java: heapExtractCodeOf("java", "min"), python: heapExtractCodeOf("python", "min") },
  pipeline: { c: buildHeapExtractTrace("c", "min"), cpp: buildHeapExtractTrace("cpp", "min"), java: buildHeapExtractTrace("java", "min"), python: buildHeapExtractTrace("python", "min") },
  inputs: heapTypeInput,
  rebuild: (lang, values) => {
    const type = (values.heapType === "max" ? "max" : "min") as HeapType;
    return { code: heapExtractCodeOf(lang, type), pipeline: buildHeapExtractTrace(lang, type) };
  },
  problemStatement:
    "Given the min-heap [1, 3, 2, 7, 8, 4], remove and return the minimum value (always the root). Move the LAST element into the now-empty root slot, shrink the heap by one, then 'sift down': repeatedly swap it with the child that beats it, until it has no children left or already beats both of them. Switch to Max-Heap to extract the maximum instead, with every comparison reversed.",
};

const quizFor = () => [
  {
    question: "Why must a (binary) heap be a COMPLETE binary tree for the array-index trick (parent at (i-1)/2, children at 2i+1/2i+2) to work?",
    options: [
      "A complete tree has no gaps when laid out level by level, left to right, so every array index from 0 to size-1 maps to exactly one real node, with no empty slots to skip over",
      "It doesn't actually need to be complete, that's just a convention",
      "Only complete trees can store numbers",
      "Completeness is required so the heap can be sorted afterward",
    ],
    answerIndex: 0,
    explanation: "If the tree could have arbitrary gaps (like a general BST), the simple arithmetic index formulas would no longer correctly point at a node's real parent/children, you'd need actual pointers instead.",
  },
  {
    question: "What is 'sift-up' (used by insert), and when does it stop?",
    options: [
      "Repeatedly comparing the newly inserted value with its parent and swapping if it's smaller, stopping once it reaches the root or is no longer smaller than its parent",
      "Repeatedly comparing a value with its children and swapping with the smaller one",
      "A full re-sort of the entire array after every insertion",
      "Sift-up only ever runs exactly once, regardless of the heap's contents",
    ],
    answerIndex: 0,
    explanation: "Insert always appends at the end (preserving completeness), then sift-up walks that one value upward until the min-heap property (parent <= children) is restored.",
  },
  {
    question: "Insert 0 into [1, 3, 2, 7, 8, 4]. What is the final array?",
    options: ["[0, 3, 1, 7, 8, 4, 2]", "[0, 1, 2, 3, 4, 7, 8]", "[1, 3, 2, 7, 8, 4, 0]", "[0, 3, 2, 7, 8, 4, 1]"],
    answerIndex: 0,
    explanation: "0 is appended at index 6, then swaps up past 2 (its parent) and then past 1 (the new parent), landing at the root: [0, 3, 1, 7, 8, 4, 2].",
  },
  {
    question: "Why does extract-min promote the LAST element to the root, instead of just shifting every element left by one?",
    options: [
      "Moving the last element preserves the complete-tree shape in O(1); shifting everything would cost O(n) and still require a full re-sift anyway",
      "The last element is always already the second-smallest",
      "It doesn't matter which element is promoted, any would work equally well",
      "Shifting is actually what real implementations do",
    ],
    answerIndex: 0,
    explanation: "Removing the root leaves a hole; filling it with the LAST element (then shrinking size by one) keeps the array gap-free in O(1), after which sift-down fixes any ordering violation in O(log n).",
  },
  {
    question: "During sift-down, why compare against BOTH children and pick the SMALLER one, rather than just always checking the left child?",
    options: [
      "Swapping with a larger child (when the smaller one is still out of order) would leave the heap property violated at that smaller child, so you must always move down through whichever child is smaller",
      "The right child is always smaller than the left in a valid heap",
      "Only the left child needs to be checked, the right child's position is implied by it",
      "Checking both children is an optional optimization, not a correctness requirement",
    ],
    answerIndex: 0,
    explanation: "If you swapped with the larger child instead, the smaller child (now this value's sibling) could still be smaller than the value sitting above it, breaking the min-heap property one level up.",
  },
  {
    question: "Extract-min on [1, 3, 2, 7, 8, 4]. What value is returned, and what is the final array?",
    options: ["Returns 1; array becomes [2, 3, 4, 7, 8]", "Returns 1; array becomes [4, 3, 2, 7, 8]", "Returns 4; array becomes [1, 3, 2, 7, 8]", "Returns 1; array becomes [3, 2, 7, 8, 4]"],
    answerIndex: 0,
    explanation: "The root (1) is returned. 4 (the last element) is promoted to the root, giving [4,3,2,7,8], then sift-down swaps 4 with its smaller child (2), giving the final [2,3,4,7,8].",
  },
  {
    question: "What does it mean for index `left` or `right` to be \"out of bounds\" during sift-down (e.g. left < size is false)?",
    options: [
      "That child position doesn't exist, this node has fewer than 2 (possibly 0) children, so that comparison is skipped entirely",
      "The heap has become corrupted and must be rebuilt",
      "It means the heap is definitely empty",
      "It signals that sift-down should restart from the root",
    ],
    answerIndex: 0,
    explanation: "A node near the bottom of the tree may have only one child or none at all; the bounds check (index < size) is exactly what detects this so the algorithm doesn't read past the heap's actual contents.",
  },
  {
    question: "What changes between a min-heap and a max-heap implementation of insert/extract?",
    options: [
      "Only the direction of every comparison (< becomes >): the algorithms, index math, and time complexity are otherwise identical",
      "A max-heap needs a completely different data structure",
      "A max-heap cannot support insert, only extract",
      "A max-heap must be stored with pointers instead of an array",
    ],
    answerIndex: 0,
    explanation: "Min-heap and max-heap are mirror images of each other: every '<' in the min-heap code becomes '>' in the max-heap code, nothing else about the algorithm, the array layout, or the complexity changes.",
  },
];

const matchFor = () => [
  { id: "siftup", term: "Sift-up (bubble-up)", definition: "Used by insert: move a value toward the root while it's smaller than its parent" },
  { id: "siftdown", term: "Sift-down (bubble-down)", definition: "Used by extract-min: move a value toward the leaves while a child is smaller than it" },
  { id: "parentformula", term: "parent = (i - 1) / 2", definition: "The array index of node i's parent, in a 0-indexed array-backed complete binary tree" },
  { id: "childformula", term: "left = 2i + 1, right = 2i + 2", definition: "The array indices of node i's two children" },
  { id: "complete", term: "Complete binary tree", definition: "Every level full except possibly the last, which fills left to right, no gaps, exactly what a heap's array layout requires" },
  { id: "extractmin", term: "Extract-Min / Extract-Max", definition: "Remove and return the root (min or max), promote the last element, then sift it down" },
  { id: "maxheap", term: "Max-Heap", definition: "Every parent is >= its children, the root is always the maximum, every comparison is reversed from a min-heap" },
];

export const heapOperationsContent: TopicContent = {
  fileName: FILE_NAME,
  code: { c: heapInsertCodeOf("c", "min"), cpp: heapInsertCodeOf("cpp", "min"), java: heapInsertCodeOf("java", "min"), python: heapInsertCodeOf("python", "min") },
  pipeline: { c: buildHeapInsertTrace("c", "min"), cpp: buildHeapInsertTrace("cpp", "min"), java: buildHeapInsertTrace("java", "min"), python: buildHeapInsertTrace("python", "min") },
  variants: [insertVariant, extractVariant],

  quiz: { c: quizFor(), cpp: quizFor(), java: quizFor(), python: quizFor() },
  match: { c: matchFor(), cpp: matchFor(), java: matchFor(), python: matchFor() },

  complexity: {
    time: "O(log n)",
    space: "O(1)",
    explanation:
      "Both insert and extract-min cost O(log n). A heap holding n elements is a complete binary tree, so its height is O(log n), the smallest possible height for n nodes. Sift-up and sift-down each do O(1) work per level (one comparison, at most one swap) and move at most one level per step, so the total work is bounded by the tree's height, O(log n). Both operations use only a handful of extra index/temp variables, not any auxiliary data structure that grows with n, so space is O(1) beyond the heap array itself.",
    proof:
      "Height bound: a complete binary tree with n nodes has height h = floor(log2(n)). This is because a complete tree of height h has at least 2^h and at most 2^(h+1) - 1 nodes, so n node‌s force h = O(log n); this is the entire reason a heap is built as a COMPLETE tree in the first place, it's the shape that minimizes height for a given node count.\n\n" +
      "Sift-up (insert): the new element starts at the deepest level (index n-1, the last slot) and, in the worst case, moves up one level per iteration (root is reached after at most h swaps). Each iteration does O(1) work (one comparison against the parent, at most one swap). Total: O(h) = O(log n).\n\n" +
      "Sift-down (extract-min): the displaced element starts at the root and, in the worst case, moves down one level per iteration until it reaches a leaf. Each iteration does O(1) work (two comparisons to find the smaller child, at most one swap). Total: O(h) = O(log n).\n\n" +
      "Space: insert uses O(1) extra variables (i, parent, temp); extract-min uses O(1) extra variables (minVal, i, left, right, smallest, temp). Neither recurses nor allocates any structure whose size depends on n, so auxiliary space is O(1) for both (the heap array itself is the O(n) data being operated on, not extra working space).",
  },

  referenceTable: {
    c: {
      title: "Heap Operation Complexity",
      columns: ["Operation", "Time", "Space", "Mechanism"],
      rows: [
        ["Insert", "O(log n)", "O(1)", "Append at the end, then sift-up"],
        ["Extract-Min", "O(log n)", "O(1)", "Promote the last element to the root, then sift-down"],
        ["Find-Min (peek)", "O(1)", "O(1)", "Always the root, heap[0]"],
      ],
    },
    cpp: {
      title: "Heap Operation Complexity",
      columns: ["Operation", "Time", "Space", "Mechanism"],
      rows: [
        ["Insert", "O(log n)", "O(1)", "Append at the end, then sift-up"],
        ["Extract-Min", "O(log n)", "O(1)", "Promote the last element to the root, then sift-down"],
        ["Find-Min (peek)", "O(1)", "O(1)", "Always the root, heap[0]"],
      ],
    },
    java: {
      title: "Heap Operation Complexity",
      columns: ["Operation", "Time", "Space", "Mechanism"],
      rows: [
        ["Insert", "O(log n)", "O(1)", "Append at the end, then sift-up"],
        ["Extract-Min", "O(log n)", "O(1)", "Promote the last element to the root, then sift-down"],
        ["Find-Min (peek)", "O(1)", "O(1)", "Always the root, heap[0]"],
      ],
    },
    python: {
      title: "Heap Operation Complexity",
      columns: ["Operation", "Time", "Space", "Mechanism"],
      rows: [
        ["Insert", "O(log n)", "O(1)", "list.append(), then sift-up"],
        ["Extract-Min", "O(log n)", "O(1)", "Promote the last element to the root, then sift-down"],
        ["Find-Min (peek)", "O(1)", "O(1)", "Always the root, heap[0]"],
      ],
    },
  },

  arrayLabel: "Heap",
};
