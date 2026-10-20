import type { LearnInfo } from "@/lib/engine/types";

export const subsetsBitwiseLearnInfo: LearnInfo = {
  whatIsIt:
    "Every subset of an n-element array can be represented by an n-bit number: bit i tells you whether element i is included. Counting from 0 to 2^n - 1 and reading each number's bits walks through every possible subset exactly once.",
  whyUseful:
    "This connects bit manipulation directly to combinatorics — it's a compact, loop-only alternative to recursive subset generation, and a common building block in problems that search over all subsets (power-set enumeration, subset-sum, bitmask DP).",
  howItWorks: [
    "There are exactly 2^n possible subsets of an n-element set (including the empty set and the full set).",
    "For each mask from 0 to 2^n - 1, check each bit i: if it's 1, element i belongs to this subset.",
    "The mask's binary representation is literally a yes/no membership list for every element.",
  ],
  limitations: ["Limited to small n (this demo caps at 5 elements, 32 subsets) since the subset count grows exponentially — 2^n becomes impractical to display well before n reaches 20."],
};
