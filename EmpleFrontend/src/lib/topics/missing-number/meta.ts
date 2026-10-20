import type { LearnInfo } from "@/lib/engine/types";

export const missingNumberLearnInfo: LearnInfo = {
  whatIsIt:
    "Given an array holding the numbers 1 through n with exactly one number removed, find the missing one.",
  whyUseful:
    "It's the simplest example of a 'use a closed-form formula instead of extra memory' trick — no hash set required.",
  howItWorks: [
    "The sum of 1..n has a closed form: n(n+1)/2.",
    "Sum the array you actually have.",
    "The difference between the expected sum and the actual sum is exactly the missing number.",
  ],
  limitations: [
    "A single large array could overflow a fixed-width integer sum in C/C++/Java — an XOR-based version (XOR 1..n with every array element) avoids that risk entirely, since XOR never grows.",
  ],
};
