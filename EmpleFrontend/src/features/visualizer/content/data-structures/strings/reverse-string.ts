import type { TopicContent } from "@/features/visualizer/lib/content-types";
import { reverseStringCode, buildReverseStringTrace } from "@/features/visualizer/lib/string-trace";

function quiz(lang: string) {
  return [
    {
      question: `s = "hello". What does reversing it in place produce?`,
      options: ["olleh", "hello", "ohell", "hlleo"],
      answerIndex: 0,
      explanation: '"hello" read backward is "olleh", each character trades places with its mirror.',
    },
    {
      question: "Why does Java need `\"hello\".toCharArray()` before this algorithm can run, while C++'s std::string doesn't?",
      options: [
        "Java's String is immutable, s[left] = ... isn't legal on a String at all, so the characters must first be copied into a mutable char[]",
        "Java doesn't support string reversal",
        "toCharArray() makes the algorithm faster",
        "It's purely a style preference with no functional difference",
      ],
      answerIndex: 0,
      explanation: "A Java String can never be modified after creation. Converting to char[] (or Python's list(s)) gives a genuinely mutable sequence that swaps can write into.",
    },
    {
      question: "Why is swapping characters in place more space-efficient than building a brand new reversed string?",
      options: [
        "In-place swapping uses O(1) extra space (just a temp variable), while building a new string needs O(n) space for the copy",
        "There's no space difference between the two approaches",
        "Building a new string is actually faster in every language",
        "In-place reversal is impossible in any of these languages",
      ],
      answerIndex: 0,
      explanation: "Swapping within the existing buffer needs only a single temporary variable, whereas constructing an entirely new reversed string requires allocating space proportional to the string's length.",
    },
    {
      question: "How many swaps does reversing a string of length n require?",
      options: ["floor(n / 2)", "n", "n - 1", "n^2"],
      answerIndex: 0,
      explanation: "Each swap exchanges a pair of characters from opposite ends; an n-character string has floor(n / 2) such pairs (the middle character of an odd-length string needs no swap).",
    },
    {
      question: `s = "a" (a single character). What happens when this algorithm runs on it?`,
      options: [
        "Nothing, left (0) is never less than right (0), so the loop body never executes, and the string is correctly unchanged",
        "It crashes, since there's nothing to swap",
        "It duplicates the character",
        "It throws an index-out-of-bounds error",
      ],
      answerIndex: 0,
      explanation: "A single-character string is trivially its own reverse. left and right both start at index 0, so left < right is false immediately and the loop body never runs.",
    },
  ];
}

function match() {
  return [
    { id: "twoptr", term: "Two-pointer technique", definition: "Swapping characters from opposite ends, moving inward until the pointers meet" },
    { id: "mutable", term: "Mutable buffer", definition: "A char[] (Java) or list of characters (Python) that in-place swaps can actually write into" },
    { id: "immutablestr", term: "Immutable string", definition: "Java's String and Python's str, which can't be edited character-by-character directly" },
    { id: "swap", term: "Swap", definition: "Exchanging the values at two indices, typically via a temporary variable" },
    { id: "linear", term: "O(n) time", definition: "Each character participates in exactly one swap" },
    { id: "constant", term: "O(1) space", definition: "Only a temp variable and two pointers are needed beyond the string itself" },
  ];
}

export const reverseStringContent: TopicContent = {
  fileName: { c: "reverse_string.c", cpp: "reverse_string.cpp", java: "Main.java", python: "reverse_string.py" },
  code: reverseStringCode,
  pipeline: {
    c: buildReverseStringTrace("c"),
    cpp: buildReverseStringTrace("cpp"),
    java: buildReverseStringTrace("java"),
    python: buildReverseStringTrace("python"),
  },

  problemStatement:
    "Given a string, reverse the order of its characters in place. Use two pointers starting at opposite ends of the string, swapping the characters they point to and moving inward one step at a time until they meet or cross.",

  quiz: { c: quiz("c"), cpp: quiz("cpp"), java: quiz("java"), python: quiz("python") },
  match: { c: match(), cpp: match(), java: match(), python: match() },

  complexity: {
    time: "O(n)",
    space: "O(1)",
    explanation:
      "Two pointers start at opposite ends of the string and swap their characters, moving one step toward each other after every swap, until they meet or cross. Every character participates in exactly one swap, so the total work is proportional to the string's length. Because the swapping happens within a single mutable buffer using only one temporary variable, no extra memory proportional to the input is needed, though languages with immutable strings (Java, Python) first pay a one-time O(n) cost converting to a mutable form.",
    proof:
      "Let T(n) be the number of swaps performed reversing a string of n characters.\n\n" +
      "The loop runs while left < right, with left incrementing and right decrementing by 1 each time, so it runs floor(n/2) times, each performing one swap: T(n) = floor(n/2), which is O(n).\n\n" +
      "Every character must move to its mirrored position for the reversal to be correct, so at least floor(n/2) swaps (touching all n characters) are necessary, confirming O(n) is tight.\n\n" +
      "Space: only one temporary variable (or, with tuple assignment, none at all) plus the two pointers exist at any time, O(1) regardless of n, aside from the one-time O(n) buffer conversion needed in Java and Python.",
  },

  arrayLabel: "String",
};
