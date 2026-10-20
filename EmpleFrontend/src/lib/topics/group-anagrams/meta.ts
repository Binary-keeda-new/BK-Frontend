import type { LearnInfo } from "@/lib/engine/types";

export const groupAnagramsLearnInfo: LearnInfo = {
  whatIsIt: "Given a list of words, partition them into groups where every word in a group is an anagram of every other word in that group.",
  whyUseful: "A direct application of hashing with a custom key: instead of comparing every pair of words (O(n²)), give every word a canonical signature and bucket by it in one pass.",
  howItWorks: [
    "For each word, compute a canonical key — its letters sorted alphabetically (e.g. \"eat\" → \"aet\").",
    "Anagrams always share the same sorted-letter key.",
    "Use a hash map from key → list of words, appending each word to its bucket.",
  ],
  limitations: ["Sorting each word's letters costs O(k log k) for a word of length k — for very long words, a character-count signature (like Check Anagram uses) avoids the sort and is faster."],
};
