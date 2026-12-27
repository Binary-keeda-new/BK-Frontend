import type { TopicContent } from "@/features/visualizer/lib/content-types";
import { vowelsCode, buildVowelsTrace } from "@/features/visualizer/lib/string-trace";

function quiz(lang: string) {
  return [
    {
      question: `s = "learning". How many vowels does this count?`,
      options: ["3", "2", "4", "8"],
      answerIndex: 0,
      explanation: "l-e-a-r-n-i-n-g contains exactly three vowels: e, a, and i.",
    },
    {
      question: "Why does the C version loop with `s[i] != '\\0'` instead of `i < strlen(s)`?",
      options: [
        "Checking the null terminator directly as you go avoids calling strlen() first (which would itself scan the whole string), so the string is only scanned once instead of twice",
        "C requires null-terminator checks by law",
        "strlen() doesn't work on char arrays",
        "It has no effect on performance either way",
      ],
      answerIndex: 0,
      explanation: "Computing i < strlen(s) would re-scan the string on every call to strlen inside a naive loop condition, checking s[i] != '\\0' directly is the idiomatic, single-pass way to walk a C string.",
    },
    {
      question: "What is the time complexity of counting vowels in a string of length n?",
      options: ["O(n)", "O(1)", "O(n^2)", "O(log n)"],
      answerIndex: 0,
      explanation: "Each character is checked against the vowel set exactly once, so the work scales linearly with the string's length.",
    },
    {
      question: `s = "rhythm". How many vowels does this count?`,
      options: ["0", "1", "2", "6"],
      answerIndex: 0,
      explanation: "r-h-y-t-h-m contains none of a, e, i, o, u, 'y' is a consonant here, so the count is 0.",
    },
    {
      question: "Why does the algorithm check against a fixed set {a, e, i, o, u} rather than, say, checking if the character is NOT a consonant?",
      options: [
        "The vowel set is small and well-defined, making a direct membership check simpler and just as fast as any consonant-exclusion logic",
        "Consonants can't be identified in code",
        "It would be impossible to write a consonant check",
        "Checking vowels directly is actually slower",
      ],
      answerIndex: 0,
      explanation: "With only 5 vowels (and their uppercase forms) versus 21 consonants, checking membership in the smaller, fixed vowel set is the simplest and most direct approach.",
    },
  ];
}

function match() {
  return [
    { id: "vowelset", term: "Vowel set", definition: "The fixed set {a, e, i, o, u} each character is checked against" },
    { id: "accumulator", term: "count", definition: "A running total incremented once per vowel found" },
    { id: "onepass", term: "Single pass", definition: "Each character is visited exactly once to decide vowel or not" },
    { id: "nullcheck", term: "s[i] != '\\0'", definition: "C's idiom for looping until the end of a string, without calling strlen() first" },
    { id: "linear", term: "O(n) time", definition: "Work grows proportionally with the string's length" },
    { id: "constant", term: "O(1) space", definition: "Only the count variable is needed, regardless of string length" },
  ];
}

export const vowelsInStringContent: TopicContent = {
  fileName: { c: "vowels.c", cpp: "vowels.cpp", java: "Main.java", python: "vowels.py" },
  code: vowelsCode,
  pipeline: {
    c: buildVowelsTrace("c"),
    cpp: buildVowelsTrace("cpp"),
    java: buildVowelsTrace("java"),
    python: buildVowelsTrace("python"),
  },

  problemStatement:
    "Given a string, count how many of its characters are vowels (a, e, i, o, u). Walk the string one character at a time, checking each against the set of vowels, and increment a counter whenever a match is found.",

  quiz: { c: quiz("c"), cpp: quiz("cpp"), java: quiz("java"), python: quiz("python") },
  match: { c: match(), cpp: match(), java: match(), python: match() },

  complexity: {
    time: "O(n)",
    space: "O(1)",
    explanation:
      "Counting vowels requires looking at every character at least once, an unseen character could always be a vowel, so a single O(n) pass checking each character against the fixed vowel set is both necessary and sufficient. Only one accumulator variable is needed regardless of the string's length, giving O(1) space.",
    proof:
      "Let T(n) be the number of vowel checks performed on a string of length n.\n\n" +
      "The loop runs exactly n times (once per character), and each iteration does O(1) work (a constant-size membership check against {a, e, i, o, u}), so T(n) = n, which is O(n).\n\n" +
      "Every character must be inspected at least once, skipping one risks missing a vowel, so n is also a lower bound, making O(n) tight.\n\n" +
      "Space: only the counter and loop index exist throughout, both O(1) regardless of n.",
  },

  arrayLabel: "String",
};
