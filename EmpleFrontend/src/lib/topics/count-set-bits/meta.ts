import type { LearnInfo } from "@/lib/engine/types";

export const countSetBitsLearnInfo: LearnInfo = {
  whatIsIt:
    "Counting set bits (the 'population count' or 'Hamming weight') means counting how many bits equal 1 in a number's binary representation.",
  whyUseful:
    "It shows up in error-correcting codes, cryptography, and competitive programming, and is a good first example of how two correct algorithms for the same problem can have very different running times.",
  howItWorks: [
    "Naive approach: shift the number right by each bit position and mask with 1, checking all 8 bits every time — always O(bits), regardless of how many are actually set.",
    "Brian Kernighan's algorithm: n & (n - 1) clears only the lowest set bit each time. Looping until n becomes 0 takes exactly as many iterations as there are set bits — O(set bits), which is often much faster for sparse numbers.",
  ],
  limitations: ["This demo uses an 8-bit window for readability; real code typically targets a fixed width like 32 or 64 bits, or uses a dedicated CPU instruction (popcount) where available."],
};
