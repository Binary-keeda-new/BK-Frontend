import type { LearnInfo } from "@/lib/engine/types";

export const primesInRangeLearnInfo: LearnInfo = {
  whatIsIt:
    "Find every prime number within a range [L, R] using the Sieve of Eratosthenes: mark every multiple of every prime as composite, and whatever's left unmarked is prime.",
  whyUseful:
    "Checking each number individually for primality (trial division) costs O(√n) per number. A sieve amortizes that cost across the whole range, finding every prime up to R in O(R log log R) total.",
  howItWorks: [
    "Start assuming every number from 2 to R might be prime.",
    "For each number p that's still unmarked, it must be prime (nothing smaller marked it) — mark every multiple of p starting from p² (smaller multiples were already marked by smaller primes).",
    "Stop once p² exceeds R — any remaining unmarked composite would have to have a factor ≤ √R, which would already have marked it.",
    "Read off every unmarked number in [L, R] as a prime.",
  ],
  limitations: ["Memory grows with R, not with the size of the range — sieving up to a very large R just to query a narrow high range wastes space; a segmented sieve fixes this but adds complexity."],
};
