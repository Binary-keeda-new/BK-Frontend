import type { LearnInfo } from "@/lib/engine/types";

export const editDistanceLearnInfo: LearnInfo = {
  whatIsIt:
    "Edit distance (Levenshtein distance) is the minimum number of single-character insertions, deletions, or replacements needed to transform one string into another.",
  whyUseful:
    "It powers spell-checkers ('did you mean...'), DNA sequence alignment, and fuzzy string matching/autocorrect.",
  howItWorks: [
    "dp[i][j] = edit distance between the first i characters of s1 and the first j characters of s2.",
    "Base cases: turning an empty string into a j-length string takes j inserts (dp[0][j] = j), and vice versa for deletes (dp[i][0] = i).",
    "If the current characters match, no edit is needed: dp[i][j] = dp[i-1][j-1].",
    "Otherwise, take the cheapest of three options plus one edit: delete (dp[i-1][j]), insert (dp[i][j-1]), or replace (dp[i-1][j-1]).",
  ],
  limitations: ["Assumes all three operations (insert, delete, replace) cost 1 — weighted variants (e.g. a cheaper or more expensive replace) need a modified recurrence."],
};
