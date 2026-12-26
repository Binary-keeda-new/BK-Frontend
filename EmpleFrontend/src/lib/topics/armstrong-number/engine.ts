import type { ExecutionStep, ExecutionTrace, OperationDef } from "@/lib/engine/types";
import type { ArmstrongState, ArmstrongInput } from "./types";

function step(
  number: number,
  digits: number[],
  power: number,
  computedTerms: number[],
  sum: number,
  isArmstrong: boolean | null,
  tag: string,
  explanation: string,
  isFinal = false
): ExecutionStep<ArmstrongState> {
  return {
    state: { number, digits: [...digits], power, computedTerms: [...computedTerms], sum, isArmstrong },
    tag,
    explanation,
    isFinal,
  };
}

function getDigits(n: number): number[] {
  if (n === 0) return [0];
  const digits: number[] = [];
  let temp = n;
  while (temp > 0) {
    digits.unshift(temp % 10);
    temp = Math.floor(temp / 10);
  }
  return digits;
}

export function runCheckArmstrong(input: ArmstrongInput): ExecutionTrace<ArmstrongState> {
  const { number } = input;
  const steps: ExecutionStep<ArmstrongState>[] = [];

  if (number < 0) {
    steps.push(
      step(number, [], 0, [], 0, null, "error", "Armstrong numbers are only defined for non-negative integers — digit extraction doesn't make sense for a negative number.", true)
    );
    return { operationLabel: "Check Armstrong", steps };
  }

  const digits = getDigits(number);
  const power = digits.length;
  steps.push(
    step(number, digits, power, [], 0, null, "start", `${number} has ${power} digit${power === 1 ? "" : "s"}: [${digits.join(", ")}]. Each digit will be raised to the power ${power}.`)
  );

  const computedTerms: number[] = [];
  let sum = 0;
  for (const d of digits) {
    const term = Math.pow(d, power);
    computedTerms.push(term);
    sum += term;
    steps.push(
      step(number, digits, power, computedTerms, sum, null, "compute-digit", `${d}^${power} = ${term}. Running sum: ${sum}.`)
    );
  }

  const isArmstrong = sum === number;
  steps.push(
    step(
      number,
      digits,
      power,
      computedTerms,
      sum,
      isArmstrong,
      "compare",
      `Sum of digit powers = ${sum}. Original number = ${number}. ${
        isArmstrong ? `They match — ${number} is an Armstrong number!` : `They don't match — ${number} is not an Armstrong number.`
      }`,
      true
    )
  );

  return { operationLabel: "Check Armstrong", steps };
}

export const armstrongOperation: OperationDef<ArmstrongInput, ArmstrongState> = {
  id: "check-armstrong",
  label: "check-armstrong(n)",
  description: "An Armstrong (narcissistic) number equals the sum of its own digits, each raised to the power of the digit count. 153 = 1³+5³+3³.",
  run: runCheckArmstrong,
  complexity: {
    time: { single: "O(digits) — roughly O(log₁₀ n)" },
    space: "O(digits)",
  },
  sourceByLanguage: {
    cpp: {
      code: `#include <iostream>
using namespace std;

bool isArmstrong(int n);

int main() {
    int n = 153;
    cout << (isArmstrong(n) ? "true" : "false") << endl;
    return 0;
}

int power(int base, int exp) {
    int result = 1;
    for (int i = 0; i < exp; i++) result *= base;
    return result;
}

bool isArmstrong(int n) {
    int digitCount = 0;
    int temp = n;
    do {
        digitCount++;
        temp /= 10;
    } while (temp > 0);

    int sum = 0;
    temp = n;
    do {
        int digit = temp % 10;
        sum += power(digit, digitCount);
        temp /= 10;
    } while (temp > 0);

    return sum == n;
}`,
      lineMap: { start: 6, "compute-digit": 30, compare: 34 },
    },
    python: {
      code: `def is_armstrong(n):
    digits = str(n)
    power = len(digits)
    total = sum(int(d) ** power for d in digits)
    return total == n`,
      lineMap: { start: 3, "compute-digit": 4, compare: 5 },
    },
    java: {
      code: `public class Main {
    public static void main(String[] args) {
        int n = 153;
        System.out.println(isArmstrong(n));
    }

    static int power(int base, int exp) {
        int result = 1;
        for (int i = 0; i < exp; i++) result *= base;
        return result;
    }

    static boolean isArmstrong(int n) {
        int digitCount = 0;
        int temp = n;
        do {
            digitCount++;
            temp /= 10;
        } while (temp > 0);

        int sum = 0;
        temp = n;
        do {
            int digit = temp % 10;
            sum += power(digit, digitCount);
            temp /= 10;
        } while (temp > 0);

        return sum == n;
    }
}`,
      lineMap: { start: 2, "compute-digit": 25, compare: 29 },
    },
    c: {
      code: `#include <stdio.h>

int isArmstrong(int n);

int main() {
    int n = 153;
    printf("%d\\n", isArmstrong(n));
    return 0;
}

int power(int base, int exp) {
    int result = 1;
    for (int i = 0; i < exp; i++) result *= base;
    return result;
}

int isArmstrong(int n) {
    int digitCount = 0;
    int temp = n;
    do {
        digitCount++;
        temp /= 10;
    } while (temp > 0);

    int sum = 0;
    temp = n;
    do {
        int digit = temp % 10;
        sum += power(digit, digitCount);
        temp /= 10;
    } while (temp > 0);

    return sum == n;
}`,
      lineMap: { start: 5, "compute-digit": 29, compare: 33 },
    },
  },
};
