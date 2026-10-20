import type { LearnInfo } from "@/lib/engine/types";

export const primeNumberLearnInfo: LearnInfo = {
  whatIsIt:
    "A prime number is a whole number greater than 1 that has exactly two divisors: 1 and itself. 2, 3, 5, 7, 11, and 13 are prime; 1, 4, 6, 8, and 9 are not.",
  whyUseful:
    "Primality testing underlies cryptography (RSA relies on large primes), hashing, and is one of the most common 'write a function' exercises for practicing loops and early-exit conditions.",
  howItWorks: [
    "Numbers less than 2 are never prime, by definition — handle this as a special case first.",
    "Test candidate divisors starting at 2.",
    "If any divisor up to √n divides n evenly, n is not prime.",
    "If no divisor up to √n divides n evenly, n is prime — you never need to check beyond √n.",
  ],
  limitations: [
    "Trial division is O(√n), which is fine for everyday numbers but far too slow for the huge numbers used in cryptography — those rely on probabilistic tests like Miller-Rabin instead.",
  ],
};
