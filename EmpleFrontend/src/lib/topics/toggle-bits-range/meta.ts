import type { LearnInfo } from "@/lib/engine/types";

export const toggleBitsLearnInfo: LearnInfo = {
  whatIsIt:
    "Toggling bits in a range means flipping every bit between two positions (0 becomes 1, 1 becomes 0) while leaving every other bit untouched.",
  whyUseful:
    "This pattern — build a mask, then combine it with the target using a bitwise operator — is the general template behind setting, clearing, and toggling arbitrary groups of bits, common in flags and hardware registers.",
  howItWorks: [
    "Build a mask with 1s exactly in the positions you want to flip: ((1 << width) - 1) gives `width` ones at the bottom, then shifting left by l moves them into place.",
    "XOR the number with that mask: XOR flips a bit wherever the mask has a 1, and leaves it unchanged wherever the mask has a 0.",
  ],
  limitations: ["This demo works within an 8-bit view (positions 0-7); the same mask-and-XOR technique works at any bit width."],
};
