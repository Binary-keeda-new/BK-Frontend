import type { TopicContent } from "@/features/visualizer/lib/content-types";
import { palindromeCode, palindromeCodeAll, buildPalindromeTrace } from "@/features/visualizer/lib/string-trace";

function quiz(lang: string) {
  return [
    {
      question: `s = "level". Is this a palindrome, and why?`,
      options: [
        "Yes, reading it forward (l-e-v-e-l) gives the same sequence as reading it backward",
        "No, it has an odd number of letters",
        "No, 'l' and 'v' don't match",
        "Yes, but only because it's 5 letters long",
      ],
      answerIndex: 0,
      explanation: "A palindrome reads the same forward and backward. \"level\" mirrors perfectly around its middle letter 'v'.",
    },
    {
      question: "Why does the two-pointer loop stop as soon as left >= right, without an explicit check on the middle character?",
      options: [
        "A single middle character (in an odd-length string) is always equal to itself, so there's nothing left to compare once the pointers meet",
        "The middle character is skipped and never checked, which is a bug",
        "It only works for even-length strings",
        "C requires an extra null check at the middle",
      ],
      answerIndex: 0,
      explanation: "Once left and right meet (odd length) or cross (even length), every pair of mirrored characters has already been compared, there's nothing more to verify.",
    },
    {
      question: "Why does the algorithm break out of the loop immediately on the first mismatch, instead of checking every remaining pair?",
      options: [
        "A single mismatch is enough to prove the string isn't a palindrome, continuing to check more pairs can't change that answer, so stopping early saves work",
        "Breaking early is required by the compiler",
        "It would otherwise loop forever",
        "Checking more pairs would change the final answer",
      ],
      answerIndex: 0,
      explanation: "Once isPalindrome is false, no further comparison can make it true again, so an early break avoids wasted work without affecting correctness.",
    },
    {
      question: `s = "hello". Is this a palindrome?`,
      options: [
        "No, reversed it reads \"olleh\", which doesn't match \"hello\"",
        "Yes, it has 5 letters, same as \"level\"",
        "No, it contains the letter 'l' twice",
        "Yes, all 5-letter words are palindromes",
      ],
      answerIndex: 0,
      explanation: "\"hello\" reversed is \"olleh\", a completely different sequence, so it fails the mirror-symmetry test at the very first comparison (h vs o).",
    },
    {
      question: "What is the best-case scenario for this algorithm, in terms of how many comparisons it makes?",
      options: [
        "A mismatch at the very first pair (left = 0, right = length - 1), the loop exits after just one comparison",
        "A true palindrome always takes the fewest comparisons",
        "The best case always takes exactly n/2 comparisons, same as the worst case",
        "There is no best case, it's always O(n)",
      ],
      answerIndex: 0,
      explanation: "If the very first and last characters already differ, isPalindrome is set false and the loop breaks immediately, just one comparison, independent of the string's length.",
    },
  ];
}

function match() {
  return [
    { id: "twoptr", term: "Two-pointer technique", definition: "Comparing characters from both ends inward to check symmetry" },
    { id: "flag", term: "isPalindrome flag", definition: "A boolean assumed true at the start, set false the moment a mismatch is found" },
    { id: "earlyexit", term: "Early exit (break)", definition: "Stopping the loop as soon as the answer is already determined" },
    { id: "mirror", term: "Mirror symmetry", definition: "The property that character i equals character (length - 1 - i) for every i" },
    { id: "linear", term: "O(n) time", definition: "At most n/2 comparisons are needed, each checking one mirrored pair" },
    { id: "constant", term: "O(1) space", definition: "Only two pointers and a flag are used, regardless of string length" },
  ];
}

export const palindromeContent: TopicContent = {
  fileName: { c: "palindrome.c", cpp: "palindrome.cpp", java: "Main.java", python: "palindrome.py" },
  code: palindromeCode,
  pipeline: {
    c: buildPalindromeTrace("c"),
    cpp: buildPalindromeTrace("cpp"),
    java: buildPalindromeTrace("java"),
    python: buildPalindromeTrace("python"),
  },

  problemStatement:
    "Given a string, determine whether it reads the same forward and backward. Place two pointers at opposite ends of the string and move them toward each other, comparing the characters they point to at each step, if every pair matches until the pointers meet or cross, the string is a palindrome; a single mismatch proves it isn't.",

  quiz: { c: quiz("c"), cpp: quiz("cpp"), java: quiz("java"), python: quiz("python") },
  match: { c: match(), cpp: match(), java: match(), python: match() },

  complexity: {
    time: "O(n)",
    space: "O(1)",
    explanation:
      "Two pointers start at opposite ends and move toward each other, comparing one pair of characters per step. In the worst case (a true palindrome, or a mismatch only at the very center) the pointers traverse about half the string, so the work is proportional to n. No extra storage is needed beyond the two pointers and a boolean flag.",
    proof:
      "Let T(n) be the number of character comparisons for a string of length n.\n\n" +
      "The loop runs while left < right, with left incrementing and right decrementing each iteration (until a mismatch breaks it early), so it runs at most floor(n/2) times, each doing one comparison: T(n) <= floor(n/2), which is O(n).\n\n" +
      "For a true palindrome, every one of the floor(n/2) mirrored pairs must be checked to be sure, so Omega(n/2) is also required in that case, making O(n) tight for the worst case.\n\n" +
      "Space: left, right, and isPalindrome are the only extra variables, three O(1) values regardless of n.",
  },

  inputs: [
    {
      type: "select",
      key: "sample",
      label: "Sample string",
      defaultValue: "emple",
      options: [
        { label: "emple (not a palindrome)", value: "emple" },
        { label: "level (palindrome)", value: "level" },
        { label: "madam (palindrome)", value: "madam" },
        { label: "racecar (palindrome)", value: "racecar" },
        { label: "hello (not a palindrome)", value: "hello" },
        { label: "world (not a palindrome)", value: "world" },
        { label: "python (not a palindrome)", value: "python" },
      ],
    },
  ],
  rebuild: (lang, values) => ({
    code: palindromeCodeAll(String(values.sample))[lang],
    pipeline: buildPalindromeTrace(lang, String(values.sample)),
  }),

  arrayLabel: "String",
};
