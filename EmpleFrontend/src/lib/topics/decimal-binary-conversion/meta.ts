import type { LearnInfo } from "@/lib/engine/types";

export const decimalBinaryLearnInfo: LearnInfo = {
  whatIsIt:
    "Computers store every value in binary (base 2). Converting between decimal (base 10, what people read) and binary (what hardware stores) is one of the most fundamental translations in computing.",
  whyUseful:
    "Understanding this conversion makes bit manipulation, memory layouts, and number systems in general much less mysterious — every other bit trick in this app builds on it.",
  howItWorks: [
    "Decimal → Binary: repeatedly divide by 2, recording the remainder (0 or 1) each time; the remainders, read bottom-to-top, are the binary digits.",
    "Binary → Decimal: multiply each binary digit by 2 raised to its position (counting from 0 at the rightmost digit), and sum the results.",
  ],
  limitations: ["This demo is limited to 8 bits (0-255) for a readable visualization; the same technique scales to any bit width."],
};
