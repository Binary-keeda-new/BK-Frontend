import type { TopicContent } from "@/features/visualizer/lib/content-types";
import { bubbleSortCode, buildBubbleSortTrace } from "@/features/visualizer/lib/sorting-trace";

function quiz() {
  return [
    {
      question: "What does one full pass of bubble sort guarantee?",
      options: [
        "The largest remaining element 'bubbles up' to its correct final position at the end of the unsorted portion",
        "The entire array becomes sorted",
        "The smallest element moves to the front",
        "Nothing, passes have no guaranteed effect",
      ],
      answerIndex: 0,
      explanation: "Each pass compares every adjacent pair, so the biggest value among them is swapped forward every time it's the larger of a pair, pushing it all the way to the end.",
    },
    {
      question: "arr = [5, 2, 8, 1, 9]. After the FIRST pass of bubble sort, what does the array look like?",
      options: ["[2, 5, 1, 8, 9]", "[1, 2, 5, 8, 9]", "[2, 8, 1, 5, 9]", "[5, 2, 8, 1, 9] (unchanged)"],
      answerIndex: 0,
      explanation: "Comparing adjacent pairs left to right: (5,2) swap, (5,8) no swap, (8,1) swap, (8,9) no swap, leaving [2, 5, 1, 8, 9], with 9 now in its final spot.",
    },
    {
      question: "Why does the inner loop's range shrink by one each pass (n - i - 1)?",
      options: [
        "Because the last i elements are already confirmed sorted from previous passes, re-comparing them is pointless",
        "To make the code shorter",
        "It's a bug, it should always go to n - 1",
        "It has no real effect on performance",
      ],
      answerIndex: 0,
      explanation: "Every completed pass fixes one more element at the end, so each subsequent pass has one fewer element left to check.",
    },
    {
      question: "What is bubble sort's worst-case and best-case time complexity (as shown here, without an early-exit flag)?",
      options: ["O(n^2) worst case, O(n^2) best case", "O(n^2) worst case, O(n) best case", "O(n log n) both", "O(n) both"],
      answerIndex: 0,
      explanation: "Without a flag to detect 'no swaps happened', this version always runs every comparison in every pass, even on an already-sorted array, so best case is also O(n^2).",
    },
    {
      question: "How could this implementation be improved to run in O(n) on an already-sorted array?",
      options: [
        "Track whether any swap happened during a pass; if none did, the array is already sorted and the algorithm can stop early",
        "Sort the array first",
        "Use a smaller array",
        "It's impossible to improve bubble sort",
      ],
      answerIndex: 0,
      explanation: "A 'swapped' flag that breaks out of the outer loop early is the standard optimization, turning the best case into O(n) for an already-sorted input.",
    },
  ];
}

function match() {
  return [
    { id: "pass", term: "Pass", definition: "One full left-to-right sweep comparing every adjacent pair" },
    { id: "bubble", term: "Bubbling up", definition: "How the largest unsorted value moves one step right on every swap, eventually reaching its final position" },
    { id: "adjacent", term: "Adjacent swap", definition: "Bubble sort only ever swaps two neighboring elements, never jumps elements far apart" },
    { id: "stable", term: "Stable sort", definition: "Equal elements never swap past each other, so their relative order is preserved" },
    { id: "inplace", term: "In-place", definition: "Sorting happens within the original array, using only O(1) extra space" },
  ];
}

export const bubbleSortContent: TopicContent = {
  fileName: { c: "bubble_sort.c", cpp: "bubble_sort.cpp", java: "Main.java", python: "bubble_sort.py" },
  code: bubbleSortCode,
  pipeline: {
    c: buildBubbleSortTrace("c"),
    cpp: buildBubbleSortTrace("cpp"),
    java: buildBubbleSortTrace("java"),
    python: buildBubbleSortTrace("python"),
  },

  problemStatement:
    "Given an array of integers, sort it into ascending order by repeatedly stepping through it, comparing each pair of adjacent elements, and swapping them if they're in the wrong order. Repeat until no more passes are needed.",

  quiz: { c: quiz(), cpp: quiz(), java: quiz(), python: quiz() },
  match: { c: match(), cpp: match(), java: match(), python: match() },

  referenceTable: {
    c: { title: "Bubble Sort Complexity", columns: ["Case", "Comparisons", "Time"], rows: [["Worst (reverse sorted)", "n(n-1)/2", "O(n^2)"], ["Average", "n(n-1)/2", "O(n^2)"], ["Best (already sorted, no early exit)", "n(n-1)/2", "O(n^2)"], ["Best, WITH early-exit flag", "n-1", "O(n)"]] },
    cpp: { title: "Bubble Sort Complexity", columns: ["Case", "Comparisons", "Time"], rows: [["Worst (reverse sorted)", "n(n-1)/2", "O(n^2)"], ["Average", "n(n-1)/2", "O(n^2)"], ["Best (already sorted, no early exit)", "n(n-1)/2", "O(n^2)"], ["Best, WITH early-exit flag", "n-1", "O(n)"]] },
    java: { title: "Bubble Sort Complexity", columns: ["Case", "Comparisons", "Time"], rows: [["Worst (reverse sorted)", "n(n-1)/2", "O(n^2)"], ["Average", "n(n-1)/2", "O(n^2)"], ["Best (already sorted, no early exit)", "n(n-1)/2", "O(n^2)"], ["Best, WITH early-exit flag", "n-1", "O(n)"]] },
    python: { title: "Bubble Sort Complexity", columns: ["Case", "Comparisons", "Time"], rows: [["Worst (reverse sorted)", "n(n-1)/2", "O(n^2)"], ["Average", "n(n-1)/2", "O(n^2)"], ["Best (already sorted, no early exit)", "n(n-1)/2", "O(n^2)"], ["Best, WITH early-exit flag", "n-1", "O(n)"]] },
  },

  complexity: {
    time: "O(n^2)",
    space: "O(1)",
    explanation:
      "Bubble sort repeatedly sweeps across the array, comparing each adjacent pair and swapping them if they're out of order. Every pass guarantees the largest remaining value 'bubbles up' into its final position, so after i passes, the last i elements are correctly placed and never touched again. Because every pass (except with an early-exit optimization) scans the whole remaining unsorted portion regardless of how close to sorted the array already is, both the average and worst case are O(n^2). It sorts in place, swapping within the original array, so it needs only a constant number of extra variables (i, j, temp), giving O(1) space.",
    proof:
      "Let n be the array length. The outer loop runs for i = 0 to n-2, that's n-1 passes. The inner loop on pass i runs for j = 0 to n-i-2, that's (n-i-1) comparisons.\n\n" +
      "Total comparisons = sum over i=0 to n-2 of (n-i-1) = (n-1) + (n-2) + ... + 1 = n(n-1)/2, which is O(n^2).\n\n" +
      "Each comparison does O(1) work (one comparison, and possibly one swap of 3 assignments), so total time is O(n^2) in both the average and worst case, since this version has no 'stop early' check for an already-sorted array.\n\n" +
      "Space: only i, j, and a temporary swap variable are used, independent of n, giving O(1) auxiliary space. The sort is in-place (no second array is allocated) and stable (equal elements are never swapped past each other, since a swap only happens on a strict '>' comparison).",
  },
};
