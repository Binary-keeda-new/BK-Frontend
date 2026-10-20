import type { LearnInfo } from "@/lib/engine/types";

export const kthBitCheckLearnInfo: LearnInfo = {
  whatIsIt:
    "Checking the kth bit means determining whether a specific bit position in a number's binary representation is 0 or 1, counting from the rightmost bit as position 0.",
  whyUseful:
    "This is the most basic bit-reading operation — used for flags, permission bits, and as a building block for every other bit-manipulation technique.",
  howItWorks: [
    "Right-shift the number by k positions: n >> k moves bit k into the rightmost position.",
    "Mask with 1: (n >> k) & 1 clears every bit except the rightmost one, leaving exactly the bit you wanted to check.",
  ],
  limitations: ["This demo checks bit positions 0-7 within an 8-bit view; the same formula works at any bit width."],
};
