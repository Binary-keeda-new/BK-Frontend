import type { TopicContent } from "@/features/visualizer/lib/content-types";
import { insertionSortCode, buildInsertionSortTrace } from "@/features/visualizer/lib/sorting-trace";

function quiz() {
  return [
    {
      question: "What is the core idea behind insertion sort?",
      options: [
        "Take each element one at a time and insert it into its correct position among the already-sorted elements before it",
        "Repeatedly find the minimum and swap it to the front",
        "Compare every adjacent pair and swap out-of-order ones",
        "Split the array in half recursively",
      ],
      answerIndex: 0,
      explanation: "Insertion sort grows a sorted prefix one element at a time, shifting larger elements right to make room for the new one, like sorting a hand of playing cards.",
    },
    {
      question: "arr = [5, 2, 8, 1, 9]. After inserting arr[1] = 2 into the sorted prefix [5], what does the array look like?",
      options: ["[2, 5, 8, 1, 9]", "[5, 2, 8, 1, 9]", "[2, 8, 5, 1, 9]", "[5, 8, 2, 1, 9]"],
      answerIndex: 0,
      explanation: "key = 2 is compared to 5; since 5 > 2, 5 shifts right, and 2 is placed at index 0, giving [2, 5, 8, 1, 9].",
    },
    {
      question: "Why is insertion sort's BEST case O(n), unlike bubble sort (without an early-exit flag) or selection sort?",
      options: [
        "On an already-sorted array, the inner while loop's condition (arr[j] > key) is false immediately every time, so each of the n-1 outer iterations does only O(1) work",
        "It uses a completely different algorithm when the array happens to be sorted",
        "It isn't actually O(n), that's incorrect",
        "It only checks the first and last elements",
      ],
      answerIndex: 0,
      explanation: "When the array is already sorted, every key is already >= everything before it, so no shifting ever happens, just one comparison per outer iteration, O(n) total.",
    },
    {
      question: "What is insertion sort's worst-case time complexity, and when does it occur?",
      options: [
        "O(n^2), when the array is sorted in reverse order (every new key has to shift past all previously sorted elements)",
        "O(n log n), always",
        "O(n), always",
        "O(1), it never depends on input",
      ],
      answerIndex: 0,
      explanation: "Reverse-sorted input forces every element to shift all the way to the front, the maximum possible number of shifts at every step.",
    },
    {
      question: "Why is insertion sort often used as the base case inside hybrid sorting algorithms (like Timsort or introsort) for small sub-arrays?",
      options: [
        "It has very low constant-factor overhead and performs extremely well on small or nearly-sorted inputs, even though its worst case is O(n^2)",
        "It's always faster than O(n log n) algorithms, period",
        "It uses no comparisons at all",
        "It's the only sort that works on small arrays",
      ],
      answerIndex: 0,
      explanation: "For small n, the low overhead of insertion sort beats the higher constant factors of O(n log n) algorithms like merge sort or quicksort, which is why real-world sorts switch to it below a size threshold.",
    },
  ];
}

function match() {
  return [
    { id: "key", term: "key", definition: "The current element being inserted into the sorted prefix" },
    { id: "shift", term: "Shifting", definition: "Moving larger elements one slot right to make room for key, instead of swapping pairs" },
    { id: "sortedprefix", term: "Sorted prefix", definition: "The portion of the array (indices 0..i-1) already known to be sorted at each step" },
    { id: "adaptive", term: "Adaptive", definition: "Runs faster on nearly-sorted input, O(n) best case, since fewer shifts are needed" },
    { id: "stable", term: "Stable sort", definition: "Equal elements are never shifted past each other, since shifting only happens on a strict '>' comparison" },
  ];
}

export const insertionSortContent: TopicContent = {
  fileName: { c: "insertion_sort.c", cpp: "insertion_sort.cpp", java: "Main.java", python: "insertion_sort.py" },
  code: insertionSortCode,
  pipeline: {
    c: buildInsertionSortTrace("c"),
    cpp: buildInsertionSortTrace("cpp"),
    java: buildInsertionSortTrace("java"),
    python: buildInsertionSortTrace("python"),
  },

  problemStatement:
    "Given an array of integers, sort it into ascending order by growing a sorted prefix one element at a time, each new element is shifted leftward past any larger elements until it reaches its correct position.",

  quiz: { c: quiz(), cpp: quiz(), java: quiz(), python: quiz() },
  match: { c: match(), cpp: match(), java: match(), python: match() },

  referenceTable: {
    c: { title: "Insertion Sort Complexity", columns: ["Case", "Comparisons/Shifts", "Time"], rows: [["Worst (reverse sorted)", "n(n-1)/2", "O(n^2)"], ["Average", "n(n-1)/4 (roughly)", "O(n^2)"], ["Best (already sorted)", "n-1", "O(n)"]] },
    cpp: { title: "Insertion Sort Complexity", columns: ["Case", "Comparisons/Shifts", "Time"], rows: [["Worst (reverse sorted)", "n(n-1)/2", "O(n^2)"], ["Average", "n(n-1)/4 (roughly)", "O(n^2)"], ["Best (already sorted)", "n-1", "O(n)"]] },
    java: { title: "Insertion Sort Complexity", columns: ["Case", "Comparisons/Shifts", "Time"], rows: [["Worst (reverse sorted)", "n(n-1)/2", "O(n^2)"], ["Average", "n(n-1)/4 (roughly)", "O(n^2)"], ["Best (already sorted)", "n-1", "O(n)"]] },
    python: { title: "Insertion Sort Complexity", columns: ["Case", "Comparisons/Shifts", "Time"], rows: [["Worst (reverse sorted)", "n(n-1)/2", "O(n^2)"], ["Average", "n(n-1)/4 (roughly)", "O(n^2)"], ["Best (already sorted)", "n-1", "O(n)"]] },
  },

  complexity: {
    time: "O(n^2)",
    space: "O(1)",
    explanation:
      "Insertion sort builds a sorted prefix one element at a time: for each new element (key), it shifts every larger element in the sorted prefix one slot to the right, then drops key into the gap this creates. Unlike bubble or selection sort, its performance is HIGHLY sensitive to the input's initial order. On an already-sorted array, every key is already in place, so each of the n-1 steps does just one comparison and no shifting at all, O(n) best case. On a reverse-sorted array, every new key has to shift past everything before it, the maximum possible work, O(n^2) worst case. This adaptiveness is exactly why insertion sort is the go-to choice for small or nearly-sorted arrays, and why production sorting libraries often fall back to it for small sub-arrays inside a larger divide-and-conquer sort.",
    proof:
      "Let n be the array length. The outer loop runs for i = 1 to n-1 (n-1 iterations). On iteration i, the inner while loop shifts elements while arr[j] > key, at most i comparisons/shifts (if every one of the i already-sorted elements is larger than key).\n\n" +
      "Worst case (reverse sorted): iteration i does exactly i shifts, so total = 1 + 2 + ... + (n-1) = n(n-1)/2 = O(n^2).\n\n" +
      "Best case (already sorted): arr[j] > key is false immediately for every i (since key is already >= the element before it), so each iteration does exactly 1 comparison and 0 shifts, total = n-1 = O(n).\n\n" +
      "Average case: for a random permutation, each key is expected to need about i/2 shifts, giving total ~ n(n-1)/4, still O(n^2).\n\n" +
      "Space: only i, j, and key are tracked, independent of n, O(1) auxiliary space. The sort is in-place and stable (shifting, rather than swapping, never moves an equal element past another equal one).",
  },
};
