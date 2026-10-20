import type { LearnInfo } from "@/lib/engine/types";

export const armstrongNumberLearnInfo: LearnInfo = {
  whatIsIt:
    "An Armstrong number (also called a narcissistic number) equals the sum of its own digits, each raised to the power of how many digits it has. 153 = 1³ + 5³ + 3³ = 1 + 125 + 27 = 153.",
  whyUseful:
    "It's a classic beginner exercise that combines three fundamental skills in one problem: extracting digits from a number, computing powers, and accumulating a running sum.",
  howItWorks: [
    "Count how many digits the number has — that count is the power every digit gets raised to.",
    "For each digit, compute digit^power.",
    "Add all those values together.",
    "If the sum equals the original number, it's an Armstrong number.",
  ],
  limitations: ["Only defined for non-negative integers here — digit extraction doesn't have a natural meaning for negative numbers."],
};
