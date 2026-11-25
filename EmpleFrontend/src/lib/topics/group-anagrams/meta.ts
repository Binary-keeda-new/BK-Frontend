import type { LearnInfo } from "@/lib/engine/types";

export const groupAnagramsLearnInfo: LearnInfo = {
  problemStatement: {
    description:
      "Given an array of strings, group the words so that every word in a group is an anagram of every other word in that group, and every word belongs to exactly one group. The groups may be returned in any order.",
    constraints: [
      "1 <= words.length <= 10^4",
      "0 <= words[i].length <= 100",
      "words[i] consists of lowercase English letters.",
      "Every input word appears in exactly one output group.",
    ],
    example: {
      input: 'words = ["eat", "tea", "tan", "ate", "nat", "bat"]',
      output: '[["eat","tea","ate"], ["tan","nat"], ["bat"]]',
      explanation: '"eat", "tea" and "ate" all sort to the signature "aet", so they land in the same bucket; "tan"/"nat" share "ant"; "bat" is alone.',
    },
  },
  whatIsIt: "Given a list of words, partition them into groups where every word in a group is an anagram of every other word in that group.",
  whyUseful: "A direct application of hashing with a custom key: instead of comparing every pair of words (O(n²)), give every word a canonical signature and bucket by it in one pass.",
  howItWorks: [
    "For each word, compute a canonical key by sorting its letters alphabetically (e.g. \"eat\" → \"aet\").",
    "Anagrams always share the same sorted-letter key, since sorting erases any difference in letter order.",
    "Look up that key in a hash map from key to list of words.",
    "Append the word to its bucket, first creating a new (empty) bucket if this key hasn't been seen before.",
  ],
  limitations: ["Sorting each word's letters costs O(k log k) for a word of length k — for very long words, a character-count signature (like Check Anagram uses) avoids the sort and is faster."],
  diagram: `<svg viewBox="0 0 640 170" xmlns="http://www.w3.org/2000/svg" width="100%" style="max-width:640px">
  <text x="320" y="16" font-family="system-ui, sans-serif" font-size="12" fill="var(--text-secondary)" text-anchor="middle">words bucketed by sorted-letter signature</text>
  <rect x="30" y="34" width="170" height="110" rx="8" fill="var(--accent-cyan)" fill-opacity="0.08" stroke="var(--accent-cyan)" stroke-width="2" />
  <text x="115" y="50" font-size="11" fill="var(--accent-cyan)" text-anchor="middle">key "aet"</text>
  <rect x="45" y="58" width="60" height="26" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="75" y="71" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">eat</text>
  <rect x="115" y="58" width="60" height="26" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="145" y="71" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">tea</text>
  <rect x="80" y="94" width="60" height="26" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="110" y="107" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">ate</text>
  <rect x="235" y="34" width="150" height="110" rx="8" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" />
  <text x="310" y="50" font-size="11" fill="var(--text-secondary)" text-anchor="middle">key "ant"</text>
  <rect x="250" y="70" width="60" height="26" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="280" y="83" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">tan</text>
  <rect x="315" y="70" width="60" height="26" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="345" y="83" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">nat</text>
  <rect x="415" y="34" width="110" height="110" rx="8" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" />
  <text x="470" y="50" font-size="11" fill="var(--text-secondary)" text-anchor="middle">key "abt"</text>
  <rect x="440" y="70" width="60" height="26" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="470" y="83" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">bat</text>
  <text x="320" y="162" font-family="system-ui, sans-serif" font-size="12" fill="var(--text-secondary)" text-anchor="middle">3 groups formed from 6 input words</text>
</svg>`,
};
