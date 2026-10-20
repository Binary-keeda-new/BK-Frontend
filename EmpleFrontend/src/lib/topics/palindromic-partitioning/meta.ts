import type { LearnInfo } from "@/lib/engine/types";

export const palindromicPartitioningLearnInfo: LearnInfo = {
  whatIsIt:
    "Given a string, find the minimum number of cuts needed to split it into pieces that are each individually a palindrome (e.g. 'aab' needs 1 cut: 'aa' | 'b').",
  whyUseful:
    "It's a two-layer dynamic programming problem — a palindrome-detection DP feeding into a cut-minimization DP — making it a good example of composing simpler DP subproblems into a harder one.",
  howItWorks: [
    "Phase 1: build isPalindrome[i][j] for every substring s[i..j]. A substring is a palindrome if its outer characters match AND the substring inside them is also a palindrome (or is short enough to not need checking).",
    "Phase 2: cuts[j] = the fewest cuts needed for the prefix s[0..j]. If s[0..j] is itself a palindrome, cuts[j] = 0. Otherwise, try every split point i and take cuts[i-1] + 1 wherever s[i..j] is a palindrome, keeping the minimum.",
    "cuts[n-1] (the last index) is the final answer.",
  ],
  limitations: ["O(n²) time and space for the palindrome table — fine for short-to-medium strings, but can be memory-intensive for very long ones."],
};
