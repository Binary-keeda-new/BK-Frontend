import type { TopicContent } from "@/features/visualizer/lib/content-types";
import { anagramCode, buildAnagramTrace } from "@/features/visualizer/lib/string-trace";

function quiz(lang: string) {
  return [
    {
      question: `s1 = "listen", s2 = "silent". Are these anagrams?`,
      options: [
        "Yes, both strings use exactly the same six letters, just in a different order",
        "No, they don't start with the same letter",
        "No, they're different lengths",
        "Yes, but only because they're both common English words",
      ],
      answerIndex: 0,
      explanation: '"listen" and "silent" are both made of exactly one l, one i, one s, one t, one e, and one n, a textbook anagram pair.',
    },
    {
      question: "Why does incrementing freq[s1[i]] and decrementing freq[s2[i]] in the SAME loop correctly detect anagrams?",
      options: [
        "If every letter appears the same number of times in both strings, each slot's increments and decrements cancel out to exactly 0, any leftover non-zero slot means the letter counts differ",
        "It only works by coincidence for these two specific words",
        "The order of increment and decrement doesn't matter for any reason",
        "It actually doesn't work and needs a separate pass for each string",
      ],
      answerIndex: 0,
      explanation: "Each slot tracks (count in s1) - (count in s2) for that letter. Two strings are anagrams exactly when every letter's count matches, i.e. every slot nets to zero.",
    },
    {
      question: "Why must the algorithm also check that s1 and s2 have the same length before (or instead of) running this frequency check?",
      options: [
        "If the lengths differ, the strings can never be anagrams, and indexing s2[i] while looping to s1's length could read out of bounds if s2 is shorter",
        "Length doesn't matter for anagrams",
        "The frequency table makes a length check unnecessary even implicitly",
        "Only Python needs this check",
      ],
      answerIndex: 0,
      explanation: "Anagrams must be the same length by definition, and the simple shared-index loop shown here assumes s1 and s2 are already the same length, a real implementation should check this first.",
    },
    {
      question: `s1 = "rat", s2 = "car". Are these anagrams?`,
      options: [
        "No, 'r' and 't' appear in s1 but 'c' doesn't appear in s1 at all",
        "Yes, they're both 3 letters long",
        "Yes, they share the letters 'r' and 'a'",
        "No, because they start with different letters",
      ],
      answerIndex: 0,
      explanation: "\"rat\" has r, a, t while \"car\" has c, a, r, they share two letters but \"car\" has a 'c' and \"rat\" has a 't' that don't cancel out, so the frequency table won't end at all zeros.",
    },
    {
      question: "What is the time complexity of this frequency-table approach, compared to sorting both strings and comparing them?",
      options: [
        "O(n) here vs. O(n log n) for sort-and-compare, the frequency table avoids sorting entirely",
        "Both approaches are O(n)",
        "The frequency table is slower, at O(n^2)",
        "Sorting is always faster regardless of input size",
      ],
      answerIndex: 0,
      explanation: "Sorting costs O(n log n) before comparison can even begin; counting letter frequencies does the same job in a single O(n) pass plus a fixed O(26) check.",
    },
  ];
}

function match() {
  return [
    { id: "freqtable", term: "Frequency table", definition: "A 26-slot array counting how many times each letter of the alphabet appears" },
    { id: "netzero", term: "Net-zero check", definition: "Incrementing for one string and decrementing for the other, anagrams leave every slot at exactly 0" },
    { id: "charcode", term: "c - 'a'", definition: "Converts a lowercase letter into a 0-25 index into the frequency table" },
    { id: "samelength", term: "Equal-length precondition", definition: "Anagrams must have the same length, a real check compares lengths before comparing letters" },
    { id: "linear", term: "O(n) time", definition: "One pass to build the frequency table, one fixed 26-step pass to verify it" },
    { id: "constant", term: "O(1) space", definition: "The frequency table has a fixed size (26), independent of the input strings' length" },
  ];
}

export const anagramContent: TopicContent = {
  fileName: { c: "anagram.c", cpp: "anagram.cpp", java: "Main.java", python: "anagram.py" },
  code: anagramCode,
  pipeline: {
    c: buildAnagramTrace("c"),
    cpp: buildAnagramTrace("cpp"),
    java: buildAnagramTrace("java"),
    python: buildAnagramTrace("python"),
  },

  problemStatement:
    "Given two strings of the same length, determine whether one is an anagram of the other, meaning both use exactly the same letters, the same number of times, just rearranged. Build a 26-slot frequency table, incrementing a slot for every letter seen in the first string and decrementing it for the same letter in the second; if every slot ends at exactly 0, the strings are anagrams.",

  quiz: { c: quiz("c"), cpp: quiz("cpp"), java: quiz("java"), python: quiz("python") },
  match: { c: match(), cpp: match(), java: match(), python: match() },

  complexity: {
    time: "O(n)",
    space: "O(1)",
    explanation:
      "Building the frequency table takes one pass over both strings (length n each), and verifying every slot is zero takes a second, fixed-size pass over the 26-slot table, independent of n. Together that's O(n) time. The frequency table itself always has exactly 26 slots no matter how long the input strings are, so the space is O(1) (constant, not growing with n), a key advantage over approaches like sorting both strings first, which cost O(n log n) time.",
    proof:
      "Let T(n) be the total work for two strings of length n.\n\n" +
      "The counting loop runs n times, each doing O(1) work (two array updates), so that part is O(n).\n\n" +
      "The verification loop always runs exactly 26 times (one per letter of the alphabet), regardless of n, so that part is O(1).\n\n" +
      "Total: T(n) = O(n) + O(1) = O(n).\n\n" +
      "Space: the frequency table is a fixed-size array of 26 integers, O(1) space, independent of how long s1 and s2 are. This beats a sort-and-compare approach, which needs O(n log n) time (for the sort) even though it also uses O(n) extra space for the sorted copies.",
  },

  arrayLabel: "Frequency Table",
};
