import type { TopicContent } from "@/features/visualizer/lib/content-types";
import { selectionSortCode, buildSelectionSortTrace } from "@/features/visualizer/lib/sorting-trace";

function quiz() {
  return [
    {
      question: "What does selection sort do on each pass?",
      options: [
        "Finds the minimum value in the unsorted remainder and swaps it into the next sorted position",
        "Compares every adjacent pair and swaps out-of-order ones",
        "Inserts the current element into its correct place among already-sorted elements",
        "Splits the array in half and sorts each half independently",
      ],
      answerIndex: 0,
      explanation: "Selection sort's defining move is scanning the unsorted part for its smallest element, then placing it at the front of that unsorted region with a single swap.",
    },
    {
      question: "arr = [5, 2, 8, 1, 9]. After the FIRST pass of selection sort (i = 0), what does the array look like?",
      options: ["[1, 2, 8, 5, 9]", "[2, 5, 8, 1, 9]", "[1, 5, 8, 2, 9]", "[5, 2, 8, 1, 9] (unchanged)"],
      answerIndex: 0,
      explanation: "The minimum of the whole array is 1 at index 3; swapping arr[0] and arr[3] gives [1, 2, 8, 5, 9].",
    },
    {
      question: "At MOST how many swaps does selection sort perform to sort an array of n elements?",
      options: [
        "n - 1 (at most one swap per pass, one pass per element except the last)",
        "n(n-1)/2, the same as bubble sort",
        "0, selection sort never swaps",
        "n^2",
      ],
      answerIndex: 0,
      explanation: "Each pass does at most one swap (skipped entirely if the current position already holds the minimum), and there are n-1 passes, so at most n-1 swaps total, far fewer than bubble sort's potential swaps.",
    },
    {
      question: "Why is selection sort's time complexity O(n^2) in BOTH the best and worst case, unlike bubble sort which can be optimized to O(n) best case?",
      options: [
        "It always scans the entire remaining unsorted portion to find the minimum, regardless of how the elements are arranged, there's no 'already sorted, stop early' shortcut possible",
        "It uses recursion internally",
        "It isn't actually O(n^2), that's a common misconception",
        "It depends on which language it's implemented in",
      ],
      answerIndex: 0,
      explanation: "Finding the minimum requires examining every remaining element no matter what, so the comparison count is fixed at n(n-1)/2 regardless of input order.",
    },
    {
      question: "Why might selection sort be preferred over bubble sort in a context where swaps are expensive (e.g. writing to slow memory)?",
      options: [
        "Selection sort does at most O(n) swaps total, while bubble sort can do up to O(n^2) swaps",
        "Selection sort never needs any comparisons",
        "Selection sort is always faster in time complexity",
        "There's no difference between them",
      ],
      answerIndex: 0,
      explanation: "Both are O(n^2) in comparisons, but selection sort minimizes the number of actual swaps/writes, useful when writes are costlier than reads (e.g. flash memory).",
    },
  ];
}

function match() {
  return [
    { id: "minidx", term: "minIdx", definition: "Tracks the index of the smallest value found so far in the current pass" },
    { id: "pass", term: "Pass", definition: "One scan through the unsorted remainder to find its minimum" },
    { id: "oneswap", term: "One swap per pass", definition: "Unlike bubble sort, selection sort performs at most a single swap per pass" },
    { id: "unsorted", term: "Unsorted remainder", definition: "The portion of the array (from index i onward) not yet confirmed to be in final position" },
    { id: "inplace", term: "In-place", definition: "Sorting happens within the original array using O(1) extra space" },
  ];
}

export const selectionSortContent: TopicContent = {
  fileName: { c: "selection_sort.c", cpp: "selection_sort.cpp", java: "Main.java", python: "selection_sort.py" },
  code: selectionSortCode,
  pipeline: {
    c: buildSelectionSortTrace("c"),
    cpp: buildSelectionSortTrace("cpp"),
    java: buildSelectionSortTrace("java"),
    python: buildSelectionSortTrace("python"),
  },

  problemStatement:
    "Given an array of integers, sort it into ascending order by repeatedly finding the minimum value in the unsorted remainder and swapping it into place at the front of that remainder.",

  quiz: { c: quiz(), cpp: quiz(), java: quiz(), python: quiz() },
  match: { c: match(), cpp: match(), java: match(), python: match() },

  referenceTable: {
    c: { title: "Selection Sort Complexity", columns: ["Case", "Comparisons", "Swaps", "Time"], rows: [["Worst", "n(n-1)/2", "O(n)", "O(n^2)"], ["Average", "n(n-1)/2", "O(n)", "O(n^2)"], ["Best (already sorted)", "n(n-1)/2", "0", "O(n^2)"]] },
    cpp: { title: "Selection Sort Complexity", columns: ["Case", "Comparisons", "Swaps", "Time"], rows: [["Worst", "n(n-1)/2", "O(n)", "O(n^2)"], ["Average", "n(n-1)/2", "O(n)", "O(n^2)"], ["Best (already sorted)", "n(n-1)/2", "0", "O(n^2)"]] },
    java: { title: "Selection Sort Complexity", columns: ["Case", "Comparisons", "Swaps", "Time"], rows: [["Worst", "n(n-1)/2", "O(n)", "O(n^2)"], ["Average", "n(n-1)/2", "O(n)", "O(n^2)"], ["Best (already sorted)", "n(n-1)/2", "0", "O(n^2)"]] },
    python: { title: "Selection Sort Complexity", columns: ["Case", "Comparisons", "Swaps", "Time"], rows: [["Worst", "n(n-1)/2", "O(n)", "O(n^2)"], ["Average", "n(n-1)/2", "O(n)", "O(n^2)"], ["Best (already sorted)", "n(n-1)/2", "0", "O(n^2)"]] },
  },

  complexity: {
    time: "O(n^2)",
    space: "O(1)",
    explanation:
      "Selection sort divides the array into a sorted prefix and an unsorted remainder. On each pass, it scans the ENTIRE unsorted remainder to find its minimum value, then swaps that minimum into the front of the remainder, growing the sorted prefix by one. Because finding the minimum always requires examining every remaining element, regardless of their order, the number of comparisons is identical in the best, average, and worst case, giving O(n^2) time across the board. What selection sort does minimize is writes: at most one swap happens per pass, so at most n-1 swaps total, far fewer than bubble sort's potential O(n^2) swaps.",
    proof:
      "Let n be the array length. The outer loop runs for i = 0 to n-2 (n-1 passes). On pass i, the inner loop scans j = i+1 to n-1 to find the minimum, that's (n-1-i) comparisons.\n\n" +
      "Total comparisons = sum over i=0 to n-2 of (n-1-i) = (n-1) + (n-2) + ... + 1 = n(n-1)/2 = O(n^2). This total is FIXED, it does not depend on the input's initial order, which is why best/average/worst case are all O(n^2).\n\n" +
      "Swaps: exactly one swap happens at the end of each pass (even if minIdx == i, a 'no-op' swap with itself, which a smart implementation can skip), so at most n-1 swaps total, O(n).\n\n" +
      "Space: only i, j, and minIdx are tracked, independent of n, O(1) auxiliary space. The sort is in-place but NOT stable in general (swapping a distant minimum into place can jump it past equal elements it should have stayed behind).",
  },
};
