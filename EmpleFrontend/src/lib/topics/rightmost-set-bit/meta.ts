import type { LearnInfo } from "@/lib/engine/types";

export const rightmostSetBitLearnInfo: LearnInfo = {
  whatIsIt:
    "The 'rightmost set bit' trick isolates the lowest 1-bit of a number using the expression n & (-n), turning every other bit to 0.",
  whyUseful:
    "It's a building block for other bit tricks (like Binary Indexed Trees / Fenwick trees) and for checking or clearing the lowest set bit without a loop.",
  howItWorks: [
    "Computers represent negative numbers using two's complement: invert every bit, then add 1.",
    "Inverting flips every bit below the original rightmost set bit from 0 to 1, and flips the set bit itself to 0.",
    "Adding 1 carries through those flipped 1s, flipping them back to 0, and stops exactly at the position of the original rightmost set bit — turning it back to 1.",
    "ANDing n with -n keeps only the one position where both agree: the rightmost set bit.",
  ],
  limitations: ["This visualization constrains the two's complement view to 8 bits for readability; the same math works at any bit width."],
};
