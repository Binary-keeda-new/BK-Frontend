import type { LearnInfo } from "@/lib/engine/types";

export const checkAnagramLearnInfo: LearnInfo = {
  whatIsIt: "Two strings are anagrams if one is a rearrangement of the other's letters — same multiset of characters, different order.",
  whyUseful: "A classic frequency-counting exercise, and the same counting technique underlies the Group Anagrams problem and many hashing-based string problems.",
  howItWorks: [
    "If the lengths differ, they can't be anagrams — short-circuit immediately.",
    "Count every letter's frequency in the first string.",
    "Walk the second string, decrementing each letter's count. If any count goes negative, the second string has a letter the first doesn't (enough of) — not an anagram.",
    "If every count returns to exactly zero, the strings are anagrams.",
  ],
  limitations: ["This implementation is case-insensitive and assumes lowercase English letters — Unicode/accented characters would need a hash map instead of a 26-slot array."],
};
