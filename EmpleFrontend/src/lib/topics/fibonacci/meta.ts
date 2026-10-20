import type { LearnInfo } from "@/lib/engine/types";

export const fibonacciLearnInfo: LearnInfo = {
  whatIsIt:
    "The Fibonacci sequence starts with 0 and 1 (the convention this visualizer uses), and every later term is the sum of the two terms before it: 0, 1, 1, 2, 3, 5, 8, 13, 21, 34, ...",
  whyUseful:
    "It's a natural recurrence relation that shows up in math and nature, and it's a classic teaching example for 'overlapping subproblems' — naive recursive Fibonacci recomputes the same values over and over (O(2ⁿ)), while this iterative approach computes each term exactly once (O(n)).",
  howItWorks: [
    "Seed the sequence with its first two terms: 0 and 1.",
    "Each new term is the sum of the previous two: sequence[i] = sequence[i-1] + sequence[i-2].",
    "Repeat until the requested number of terms is reached.",
  ],
  limitations: [
    "This implementation doesn't handle negative n.",
    "Large n will overflow fixed-width integer types in C/C++/Java well before it's a problem in JavaScript.",
    "Storing the full sequence costs O(n) space; if you only need the latest value, tracking just the last two numbers brings that down to O(1).",
  ],
};
