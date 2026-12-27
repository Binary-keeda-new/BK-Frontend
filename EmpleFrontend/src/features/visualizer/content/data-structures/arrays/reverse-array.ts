import type { TopicContent } from "@/features/visualizer/lib/content-types";
import { reverseCode, buildReverseTrace } from "@/features/visualizer/lib/array-trace";

function quiz(lang: string) {
  return [
    {
      question: "Why does the two-pointer swap only need to run until left < right, not all the way to the end?",
      options: [
        "Once left and right meet or cross, every pair has already been swapped, continuing further would swap the same elements back",
        "Running further would crash the program",
        `${lang === "python" ? "Python lists can't be indexed past the middle" : "The array would overflow"}`,
        "It has no effect on correctness either way",
      ],
      answerIndex: 0,
      explanation: "Each iteration swaps one pair from opposite ends. Once the pointers meet (odd length) or cross (even length), every element has already been moved to its mirrored position.",
    },
    {
      question: "For an array of odd length, what happens to the middle element?",
      options: [
        "It never gets swapped, because left == right at that point and the loop condition left < right stops before touching it, which is correct, since the middle of a reversed array stays in place",
        "It gets duplicated",
        "It gets deleted",
        "The algorithm fails on odd-length arrays",
      ],
      answerIndex: 0,
      explanation: "The middle element of an odd-length array is its own mirror image under reversal, so leaving it untouched is exactly correct.",
    },
    {
      question: "Why is reversing in place (swapping within the same array) more memory-efficient than building a new reversed array?",
      options: [
        "It uses O(1) extra space (just a temp variable), instead of O(n) space for a second array",
        "It runs faster asymptotically, O(log n) instead of O(n)",
        "Building a new array is actually illegal in most languages",
        "There is no memory difference between the two approaches",
      ],
      answerIndex: 0,
      explanation: "In-place swapping only ever needs one temporary variable at a time, while allocating a whole second array to hold the reversed copy costs O(n) extra space.",
    },
    {
      question: "arr = [4, 2, 7, 1, 9]. What is the array after reversing?",
      options: ["[9, 1, 7, 2, 4]", "[4, 2, 7, 1, 9]", "[1, 9, 2, 7, 4]", "[9, 2, 7, 1, 4]"],
      answerIndex: 0,
      explanation: "Swapping index 0 with 4, and index 1 with 3, turns [4, 2, 7, 1, 9] into [9, 1, 7, 2, 4], index 2 (the middle) stays put.",
    },
    {
      question: "How many swaps does reversing an array of n elements require?",
      options: ["floor(n / 2)", "n", "n - 1", "n^2"],
      answerIndex: 0,
      explanation: "Each swap exchanges a pair of elements from opposite ends; with n elements there are floor(n / 2) such pairs (the middle element of an odd-length array needs no swap).",
    },
  ];
}

function match() {
  return [
    { id: "twoptr", term: "Two-pointer technique", definition: "Using two indices moving toward each other from opposite ends of the array" },
    { id: "swap", term: "Swap", definition: "Exchanging the values at two indices, typically using a temporary variable" },
    { id: "inplace", term: "In-place", definition: "Modifying the original array directly instead of allocating a new one" },
    { id: "converge", term: "Convergence", definition: "The point where left and right meet or cross, ending the loop" },
    { id: "linear", term: "O(n) time", definition: "Each element is touched by exactly one swap, so total work scales linearly" },
    { id: "constant", term: "O(1) space", definition: "Only a single temp variable is needed, regardless of array size" },
  ];
}

export const reverseArrayContent: TopicContent = {
  fileName: { c: "reverse.c", cpp: "reverse.cpp", java: "Main.java", python: "reverse.py" },
  code: reverseCode,
  pipeline: {
    c: buildReverseTrace("c"),
    cpp: buildReverseTrace("cpp"),
    java: buildReverseTrace("java"),
    python: buildReverseTrace("python"),
  },

  problemStatement:
    "Given an array, reverse the order of its elements in place, the first element becomes the last, the second becomes second-to-last, and so on. Use two pointers starting at opposite ends, swapping the pair they point to and moving inward until they meet or cross.",

  quiz: { c: quiz("c"), cpp: quiz("cpp"), java: quiz("java"), python: quiz("python") },
  match: { c: match(), cpp: match(), java: match(), python: match() },

  complexity: {
    time: "O(n)",
    space: "O(1)",
    explanation:
      "Two pointers start at opposite ends and swap their elements, moving one step toward each other after every swap. Each element participates in exactly one swap, so the total work is proportional to n. Because the swapping happens directly within the original array using only a single temporary variable, no extra memory proportional to the input is needed.",
    proof:
      "Let T(n) be the number of swaps performed reversing an array of n elements.\n\n" +
      "The loop runs while left < right, with left incrementing and right decrementing by 1 each time, so it runs floor(n/2) times, each performing exactly one swap (3 assignments). Thus T(n) = floor(n/2), which is O(n).\n\n" +
      "Every element must move to its mirrored position for the reversal to be correct, so at least floor(n/2) swaps (touching all n elements) are necessary, confirming O(n) is tight.\n\n" +
      "Space: only one temporary variable exists at any time (or, in languages with tuple assignment, no explicit temp at all) plus the two pointers, O(1) regardless of n.",
  },
};
