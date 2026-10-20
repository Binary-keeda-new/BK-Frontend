import type { LearnInfo } from "@/lib/engine/types";

export const factorialLearnInfo: LearnInfo = {
  whatIsIt:
    "n! (n factorial) is the product of every positive integer from 1 up to n, with the convention that 0! = 1. It's the canonical example for comparing a recursive solution to an iterative one, since both compute the exact same thing.",
  whyUseful:
    "Factorial shows up constantly — permutations, combinations, series expansions — but more importantly as a teaching example, it makes the recursion-vs-iteration space tradeoff concrete and visible: the recursive version keeps n stack frames alive at once, the iterative version doesn't.",
  howItWorks: [
    "Recursive: factorial(n) = n × factorial(n-1), down to the base case factorial(1) = 1 (or factorial(0) = 1). Each call waits on the stack for its recursive call to return.",
    "Iterative: a single loop multiplies a running result by every integer from 1 to n — no stack frames beyond the one function call itself.",
  ],
  limitations: [
    "Both versions here are naive (no memoization) — fine since factorial has no overlapping subproblems to exploit, unlike Fibonacci.",
    "Fixed-width integer types (C/C++/Java's int) overflow quickly — 13! already exceeds a 32-bit signed int's range.",
  ],
};
