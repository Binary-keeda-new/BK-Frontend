import type { LearnInfo } from "@/lib/engine/types";

export const vowelsLearnInfo: LearnInfo = {
  whatIsIt:
    "Walking a string one character at a time, testing each character against a fixed set of targets (the vowels a, e, i, o, u) and collecting the matches.",
  whyUseful:
    "String traversal with a per-character test is one of the most common text-processing patterns — validating input, counting characters, searching for substrings, and more all build on this same loop.",
  howItWorks: [
    "Convert each character to lowercase before comparing, so the check works regardless of the original case.",
    "Test membership against the vowel set {a, e, i, o, u}.",
    "Record (or print) every character that matches, keeping its original form and position.",
  ],
  limitations: [
    "Only the standard English vowels a/e/i/o/u are recognized here; 'y' is sometimes treated as a semi-vowel but is excluded, and non-English alphabets aren't handled.",
  ],
};
