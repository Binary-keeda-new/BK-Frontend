import type { ExecutionStep, ExecutionTrace, OperationDef } from "@/lib/engine/types";
import type { PrimeState, PrimeInput, PrimeDivisorCheck } from "./types";

function step(
  number: number,
  divisor: number | null,
  checkedDivisors: PrimeDivisorCheck[],
  isPrime: boolean | null,
  tag: string,
  explanation: string,
  isFinal = false
): ExecutionStep<PrimeState> {
  return { state: { number, divisor, checkedDivisors: [...checkedDivisors], isPrime }, tag, explanation, isFinal };
}

export function runCheckPrime(input: PrimeInput): ExecutionTrace<PrimeState> {
  const { number } = input;
  const steps: ExecutionStep<PrimeState>[] = [];
  const checked: PrimeDivisorCheck[] = [];

  if (number < 2) {
    steps.push(
      step(number, null, checked, false, "edge-case", `${number} is less than 2 — by definition, a prime number must be greater than 1 with exactly two divisors: 1 and itself. ${number} is not prime.`, true)
    );
    return { operationLabel: "Check Prime", steps };
  }

  const bound = Math.floor(Math.sqrt(number));
  steps.push(
    step(number, null, checked, null, "start", `Checking whether ${number} is prime. It's enough to test divisors from 2 up to √${number} ≈ ${bound}.`)
  );

  for (let d = 2; d * d <= number; d++) {
    const dividesEvenly = number % d === 0;
    checked.push({ divisor: d, dividesEvenly });
    if (dividesEvenly) {
      steps.push(
        step(number, d, checked, false, "found-factor", `Checking divisor ${d}: ${number} ÷ ${d} = ${number / d} with no remainder — ${d} is a factor, so ${number} is not prime.`, true)
      );
      return { operationLabel: "Check Prime", steps };
    }
    steps.push(step(number, d, checked, null, "try-divisor", `Checking divisor ${d}: ${number} is not evenly divisible by ${d}.`));
  }

  steps.push(
    step(number, null, checked, true, "confirmed-prime", `No divisor from 2 to √${number} divides ${number} evenly — ${number} is prime.`, true)
  );
  return { operationLabel: "Check Prime", steps };
}

export const primeOperation: OperationDef<PrimeInput, PrimeState> = {
  id: "check-prime",
  label: "check-prime(n)",
  description: "Test whether a number is prime by trial division — checking only divisors up to its square root, not all the way to n-1.",
  run: runCheckPrime,
  complexity: {
    time: { single: "O(√n)" },
    space: "O(1)",
    notes: ["If n = a × b with a ≤ b, then a ≤ √n — so if no factor turns up by √n, none exists beyond it either."],
  },
  sourceByLanguage: {
    cpp: {
      code: `#include <iostream>
using namespace std;

bool isPrime(int n);

int main() {
    int n = 29;
    cout << (isPrime(n) ? "true" : "false") << endl;
    return 0;
}

bool isPrime(int n) {
    if (n < 2) {
        return false;
    }
    for (int d = 2; d * d <= n; d++) {
        if (n % d == 0) {
            return false;
        }
    }
    return true;
}`,
      lineMap: { start: 6, "edge-case": 14, "try-divisor": 17, "found-factor": 18, "confirmed-prime": 21 },
    },
    python: {
      code: `def is_prime(n):
    if n < 2:
        return False
    d = 2
    while d * d <= n:
        if n % d == 0:
            return False
        d += 1
    return True`,
      lineMap: { start: 1, "edge-case": 3, "try-divisor": 6, "found-factor": 7, "confirmed-prime": 9 },
    },
    java: {
      code: `public class Main {
    public static void main(String[] args) {
        int n = 29;
        System.out.println(isPrime(n));
    }

    static boolean isPrime(int n) {
        if (n < 2) {
            return false;
        }
        for (int d = 2; d * d <= n; d++) {
            if (n % d == 0) {
                return false;
            }
        }
        return true;
    }
}`,
      lineMap: { start: 2, "edge-case": 9, "try-divisor": 12, "found-factor": 13, "confirmed-prime": 16 },
    },
    c: {
      code: `#include <stdio.h>

int isPrime(int n);

int main() {
    int n = 29;
    printf("%d\\n", isPrime(n));
    return 0;
}

int isPrime(int n) {
    if (n < 2) {
        return 0;
    }
    for (int d = 2; d * d <= n; d++) {
        if (n % d == 0) {
            return 0;
        }
    }
    return 1;
}`,
      lineMap: { start: 5, "edge-case": 13, "try-divisor": 16, "found-factor": 17, "confirmed-prime": 20 },
    },
  },
};
