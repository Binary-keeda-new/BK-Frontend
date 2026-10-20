import type { LearnInfo } from "@/lib/engine/types";

export const lcsLearnInfo: LearnInfo = {
  whatIsIt:
    "The Longest Common Subsequence (LCS) is the longest sequence of characters that appears in both strings in the same relative order — but not necessarily contiguously (unlike a substring).",
  whyUseful:
    "LCS underlies diff tools (what changed between two file versions), DNA sequence comparison, and version-control merge algorithms.",
  howItWorks: [
    "Optimal substructure + overlapping subproblems make this a DP problem: dp[i][j] = LCS length of the first i characters of s1 and first j characters of s2.",
    "If s1[i-1] == s2[j-1], that matching character extends the LCS: dp[i][j] = dp[i-1][j-1] + 1.",
    "Otherwise, the LCS so far is the better of ignoring one character from either string: dp[i][j] = max(dp[i-1][j], dp[i][j-1]).",
    "dp[m][n] holds the final answer. The actual subsequence (not just its length) can be recovered by backtracking through the table.",
  ],
  limitations: ["O(m×n) time and space — for very long strings, this can be reduced to O(min(m,n)) space, but at the cost of being unable to backtrack the actual subsequence without extra work."],
};
