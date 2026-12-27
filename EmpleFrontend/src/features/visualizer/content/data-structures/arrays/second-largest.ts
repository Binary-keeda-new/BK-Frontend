import type { TopicContent } from "@/features/visualizer/lib/content-types";
import { secondLargestCode, buildSecondLargestTrace } from "@/features/visualizer/lib/array-trace";

function quiz(lang: string) {
  return [
    {
      question: "Why does the algorithm check `arr[i] != largest` in the else-if branch?",
      options: [
        "To avoid treating a duplicate of the current largest value as a distinct second largest",
        "To skip negative numbers",
        `${lang === "python" ? "Python requires explicit inequality checks" : "It's required syntax"}`,
        "To make the loop run faster",
      ],
      answerIndex: 0,
      explanation: "Without this check, an array like [9, 9, 2] would incorrectly report 9 as the second largest, when really there's no distinct second value yet (or it's 2).",
    },
    {
      question: "Why does `second` update to the OLD largest when a new largest is found, instead of just comparing arr[i] to second directly?",
      options: [
        "Because the previous largest, now dethroned, is automatically the next-best candidate for second place, it was bigger than everything except the new value",
        "It's an arbitrary stylistic choice with no real reason",
        "To save memory",
        "Because arrays must be sorted first",
      ],
      answerIndex: 0,
      explanation: "If arr[i] beats the current largest, the old largest is still bigger than every other element seen so far (that's literally what made it the largest), so it correctly becomes the new second largest.",
    },
    {
      question: "Could this be solved by sorting the array and taking the second-to-last element? What's the trade-off?",
      options: [
        "Yes, but sorting costs O(n log n), which is slower than this single-pass O(n) approach for just finding one value",
        "No, sorting can never find the second largest",
        "Sorting is always faster than a single pass",
        "There is no difference in performance",
      ],
      answerIndex: 0,
      explanation: "Sorting works, but it does more work than necessary (O(n log n)) when a single linear scan (O(n)) already answers the specific question being asked.",
    },
    {
      question: "arr = [4, 2, 7, 1, 9]. What is the second largest value?",
      options: ["7", "9", "4", "2"],
      answerIndex: 0,
      explanation: "Sorted descending, the array reads 9, 7, 4, 2, 1, 9 is the largest and 7 is the second largest.",
    },
    {
      question: "What would this algorithm return for arr = [5, 5, 5]?",
      options: [
        "-1 (or whatever sentinel was used), there's no distinct second largest since every element is equal",
        "5, the same as the largest",
        "It would crash",
        "0",
      ],
      answerIndex: 0,
      explanation: "Since every value equals the largest, the `arr[i] != largest` guard prevents any of them from being counted as a second, distinct largest value, so second stays at its initial sentinel.",
    },
  ];
}

function match() {
  return [
    { id: "largest", term: "largest", definition: "Tracks the biggest value seen so far while scanning the array" },
    { id: "second", term: "second", definition: "Tracks the second-biggest distinct value seen so far" },
    { id: "demote", term: "Demotion", definition: "When a new largest is found, the old largest becomes the new second largest" },
    { id: "distinct", term: "Distinct check", definition: "Guarding against counting a duplicate of the largest value as a separate second largest" },
    { id: "linear", term: "O(n) time", definition: "The array is scanned exactly once to find both values" },
    { id: "sortalt", term: "Sort-based alternative", definition: "Sorting then reading the second-to-last element, correct, but O(n log n), slower than needed" },
  ];
}

export const secondLargestContent: TopicContent = {
  fileName: { c: "second_largest.c", cpp: "second_largest.cpp", java: "Main.java", python: "second_largest.py" },
  code: secondLargestCode,
  pipeline: {
    c: buildSecondLargestTrace("c"),
    cpp: buildSecondLargestTrace("cpp"),
    java: buildSecondLargestTrace("java"),
    python: buildSecondLargestTrace("python"),
  },

  problemStatement:
    "Given an array of integers, find the second-largest distinct value in a single pass, without sorting the array first. Track both the largest and second-largest values seen so far, updating one or both whenever a new element beats either record.",

  quiz: { c: quiz("c"), cpp: quiz("cpp"), java: quiz("java"), python: quiz("python") },
  match: { c: match(), cpp: match(), java: match(), python: match() },

  complexity: {
    time: "O(n)",
    space: "O(1)",
    explanation:
      "A single pass over the array keeps two running values, largest and second, updating them with O(1) work per element: either a new overall largest is found (demoting the old largest to second), or a new second-largest is found, or neither. Since every element must be examined at least once to be sure no larger value was missed, O(n) is also optimal, sorting first would cost O(n log n) for no extra benefit here.",
    proof:
      "Let T(n) be the number of comparisons made finding the second largest of n elements.\n\n" +
      "The loop runs n-1 times (i = 1 to n-1). Each iteration does at most 2 comparisons: arr[i] > largest, and if that's false, arr[i] > second && arr[i] != largest. So T(n) <= 2(n-1), which is O(n).\n\n" +
      "Lower bound: every element must be inspected, since the last unseen element could always be the true largest or second largest, so at least n-1 comparisons are unavoidable, confirming T(n) = Theta(n).\n\n" +
      "Space: only largest, second, and the loop counter are stored, 3 variables regardless of n, so O(1) space.",
  },
};
