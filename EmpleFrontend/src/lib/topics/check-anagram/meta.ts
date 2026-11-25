import type { LearnInfo } from "@/lib/engine/types";

export const checkAnagramLearnInfo: LearnInfo = {
  problemStatement: {
    description:
      "Given two strings, determine whether the second string is an anagram of the first — that is, whether it can be formed by rearranging all of the letters of the first string exactly once, with none left over.",
    constraints: [
      "1 <= wordA.length, wordB.length <= 5 * 10^4",
      "wordA and wordB consist of English letters.",
      "Comparison is case-insensitive.",
      "Strings of different lengths can never be anagrams.",
    ],
    example: {
      input: 'wordA = "listen", wordB = "silent"',
      output: "true",
      explanation: 'Both words contain exactly one each of l, i, s, t, e, n — "silent" is a rearrangement of "listen".',
    },
  },
  whatIsIt: "Two strings are anagrams if one is a rearrangement of the other's letters — same multiset of characters, different order.",
  whyUseful: "A classic frequency-counting exercise, and the same counting technique underlies the Group Anagrams problem and many hashing-based string problems.",
  howItWorks: [
    "If the lengths differ, they can't be anagrams — short-circuit immediately.",
    "Count every letter's frequency in the first string.",
    "Walk the second string, decrementing each letter's count. If any count goes negative, the second string has a letter the first doesn't (enough of) — not an anagram.",
    "If every count returns to exactly zero, the strings are anagrams.",
  ],
  limitations: ["This implementation is case-insensitive and assumes lowercase English letters — Unicode/accented characters would need a hash map instead of a 26-slot array."],
  diagram: `<svg viewBox="0 0 640 170" xmlns="http://www.w3.org/2000/svg" width="100%" style="max-width:640px">
  <text x="320" y="16" font-family="system-ui, sans-serif" font-size="12" fill="var(--text-secondary)" text-anchor="middle">"listen" vs "silent" — every letter has a matching partner</text>
  <line x1="205" y1="80" x2="297" y2="110" stroke="var(--accent-green)" stroke-width="1.2" stroke-dasharray="3 2" />
  <line x1="251" y1="80" x2="251" y2="110" stroke="var(--accent-green)" stroke-width="1.2" stroke-dasharray="3 2" />
  <line x1="297" y1="80" x2="205" y2="110" stroke="var(--accent-green)" stroke-width="1.2" stroke-dasharray="3 2" />
  <line x1="343" y1="80" x2="435" y2="110" stroke="var(--accent-green)" stroke-width="1.2" stroke-dasharray="3 2" />
  <line x1="389" y1="80" x2="343" y2="110" stroke="var(--accent-green)" stroke-width="1.2" stroke-dasharray="3 2" />
  <line x1="435" y1="80" x2="389" y2="110" stroke="var(--accent-green)" stroke-width="1.2" stroke-dasharray="3 2" />
  <rect x="185" y="40" width="40" height="40" rx="6" fill="var(--accent-green)" fill-opacity="0.12" stroke="var(--accent-green)" stroke-width="2" /><text x="205" y="60" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">l</text>
  <rect x="231" y="40" width="40" height="40" rx="6" fill="var(--accent-green)" fill-opacity="0.12" stroke="var(--accent-green)" stroke-width="2" /><text x="251" y="60" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">i</text>
  <rect x="277" y="40" width="40" height="40" rx="6" fill="var(--accent-green)" fill-opacity="0.12" stroke="var(--accent-green)" stroke-width="2" /><text x="297" y="60" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">s</text>
  <rect x="323" y="40" width="40" height="40" rx="6" fill="var(--accent-green)" fill-opacity="0.12" stroke="var(--accent-green)" stroke-width="2" /><text x="343" y="60" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">t</text>
  <rect x="369" y="40" width="40" height="40" rx="6" fill="var(--accent-green)" fill-opacity="0.12" stroke="var(--accent-green)" stroke-width="2" /><text x="389" y="60" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">e</text>
  <rect x="415" y="40" width="40" height="40" rx="6" fill="var(--accent-green)" fill-opacity="0.12" stroke="var(--accent-green)" stroke-width="2" /><text x="435" y="60" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">n</text>
  <rect x="185" y="110" width="40" height="40" rx="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="205" y="130" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">s</text>
  <rect x="231" y="110" width="40" height="40" rx="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="251" y="130" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">i</text>
  <rect x="277" y="110" width="40" height="40" rx="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="297" y="130" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">l</text>
  <rect x="323" y="110" width="40" height="40" rx="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="343" y="130" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">e</text>
  <rect x="369" y="110" width="40" height="40" rx="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="389" y="130" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">n</text>
  <rect x="415" y="110" width="40" height="40" rx="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="435" y="130" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">t</text>
  <text x="320" y="160" font-family="system-ui, sans-serif" font-size="12" fill="var(--accent-green)" text-anchor="middle">all counts return to zero → anagram = true</text>
</svg>`,
};
