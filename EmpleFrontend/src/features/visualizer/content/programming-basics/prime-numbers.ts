import type { TopicContent } from "@/features/visualizer/lib/content-types";

export const primeNumbersContent: TopicContent = {
  fileName: {
    c: "prime.c",
    cpp: "prime.cpp",
    java: "Main.java",
    python: "prime.py",
  },

  code: {
    c: `#include <stdio.h>

int main() {
    int n = 29;
    int isPrime = 1;
    for (int i = 2; i * i <= n; i++) {
        if (n % i == 0) {
            isPrime = 0;
            break;
        }
    }
    if (isPrime) {
        printf("%d is prime\\n", n);
    } else {
        printf("%d is not prime\\n", n);
    }
    return 0;
}`,
    cpp: `#include <iostream>
using namespace std;

int main() {
    int n = 29;
    bool isPrime = true;
    for (int i = 2; i * i <= n; i++) {
        if (n % i == 0) {
            isPrime = false;
            break;
        }
    }
    if (isPrime) {
        cout << n << " is prime" << endl;
    } else {
        cout << n << " is not prime" << endl;
    }
    return 0;
}`,
    java: `public class Main {
    public static void main(String[] args) {
        int n = 29;
        boolean isPrime = true;
        for (int i = 2; i * i <= n; i++) {
            if (n % i == 0) {
                isPrime = false;
                break;
            }
        }
        if (isPrime) {
            System.out.println(n + " is prime");
        } else {
            System.out.println(n + " is not prime");
        }
    }
}`,
    python: `n = 29
is_prime = True
i = 2
while i * i <= n:
    if n % i == 0:
        is_prime = False
        break
    i += 1

if is_prime:
    print(f"{n} is prime")
else:
    print(f"{n} is not prime")`,
  },

  pipeline: {
    c: [
      {
        stageLabel: "Write Source Code",
        detail: "prime.c is written using <stdio.h>, the C standard library header for input/output.",
        line: 1,
      },
      {
        stageLabel: "Enter main()",
        detail: "Execution begins inside main(), everything the program does happens between these braces.",
        line: 3,
      },
      {
        stageLabel: "Initialize",
        detail: "n is set to 29 and isPrime starts at 1 (true). The loop will try dividing n by each integer i starting from 2.",
        line: 4,
      },
      {
        stageLabel: "Check i * i <= n (i=2)",
        detail: "i * i = 4, which is <= 29, so the loop body runs for i = 2.",
        line: 6,
      },
      {
        stageLabel: "Check n % i == 0 (i=2)",
        detail: "29 % 2 = 1, not 0, 29 is not divisible by 2.",
        line: 7,
      },
      {
        stageLabel: "Check i * i <= n (i=3)",
        detail: "i * i = 9, which is <= 29, so the loop body runs for i = 3.",
        line: 6,
      },
      {
        stageLabel: "Check n % i == 0 (i=3)",
        detail: "29 % 3 = 2, not 0, not divisible by 3.",
        line: 7,
      },
      {
        stageLabel: "Check i * i <= n (i=4)",
        detail: "i * i = 16, which is <= 29, so the loop body runs for i = 4.",
        line: 6,
      },
      {
        stageLabel: "Check n % i == 0 (i=4)",
        detail: "29 % 4 = 1, not 0, not divisible by 4.",
        line: 7,
      },
      {
        stageLabel: "Check i * i <= n (i=5)",
        detail: "i * i = 25, which is <= 29, so the loop body runs for i = 5.",
        line: 6,
      },
      {
        stageLabel: "Check n % i == 0 (i=5)",
        detail: "29 % 5 = 4, not 0, not divisible by 5.",
        line: 7,
      },
      {
        stageLabel: "Loop Condition Fails",
        detail: "i becomes 6. i * i = 36, which is greater than 29, so i * i <= n is false and the loop ends. No divisor was ever found.",
        line: 6,
      },
      {
        stageLabel: "Print Result",
        detail: "isPrime is still 1, so the program prints that 29 is prime.",
        line: 13,
        output: "29 is prime",
      },
      {
        stageLabel: "Return 0 (Success)",
        detail: "return 0; hands control back to the OS, reporting a successful exit code.",
        line: 17,
        output: "29 is prime",
      },
      {
        stageLabel: "End of Program",
        detail: "The closing } marks the end of main(), there's no more code left to run.",
        line: 18,
        output: "29 is prime",
      },
    ],
    cpp: [
      {
        stageLabel: "Write Source Code",
        detail: "prime.cpp is written using <iostream>, which provides cout for console output.",
        line: 1,
      },
      {
        stageLabel: "Enter main()",
        detail: "Execution begins inside main(), everything the program does happens between these braces.",
        line: 4,
      },
      {
        stageLabel: "Initialize",
        detail: "n is set to 29 and isPrime starts as true. The loop will try dividing n by each integer i starting from 2.",
        line: 5,
      },
      {
        stageLabel: "Check i * i <= n (i=2)",
        detail: "i * i = 4, which is <= 29, so the loop body runs for i = 2.",
        line: 7,
      },
      {
        stageLabel: "Check n % i == 0 (i=2)",
        detail: "29 % 2 = 1, not 0, not divisible by 2.",
        line: 8,
      },
      {
        stageLabel: "Check i * i <= n (i=3)",
        detail: "i * i = 9, which is <= 29, so the loop body runs for i = 3.",
        line: 7,
      },
      {
        stageLabel: "Check n % i == 0 (i=3)",
        detail: "29 % 3 = 2, not 0, not divisible by 3.",
        line: 8,
      },
      {
        stageLabel: "Check i * i <= n (i=4)",
        detail: "i * i = 16, which is <= 29, so the loop body runs for i = 4.",
        line: 7,
      },
      {
        stageLabel: "Check n % i == 0 (i=4)",
        detail: "29 % 4 = 1, not 0, not divisible by 4.",
        line: 8,
      },
      {
        stageLabel: "Check i * i <= n (i=5)",
        detail: "i * i = 25, which is <= 29, so the loop body runs for i = 5.",
        line: 7,
      },
      {
        stageLabel: "Check n % i == 0 (i=5)",
        detail: "29 % 5 = 4, not 0, not divisible by 5.",
        line: 8,
      },
      {
        stageLabel: "Loop Condition Fails",
        detail: "i becomes 6. i * i = 36 > 29, so i * i <= n is false and the loop ends. No divisor was ever found.",
        line: 7,
      },
      {
        stageLabel: "Print Result",
        detail: "isPrime is still true, so the program prints that 29 is prime.",
        line: 14,
        output: "29 is prime",
      },
      {
        stageLabel: "Return 0 (Success)",
        detail: "return 0; hands control back to the OS, reporting a successful exit code.",
        line: 18,
        output: "29 is prime",
      },
      {
        stageLabel: "End of Program",
        detail: "The closing } marks the end of main(), there's no more code left to run.",
        line: 19,
        output: "29 is prime",
      },
    ],
    java: [
      {
        stageLabel: "Write Source Code",
        detail: "Main.java is written. The public class name (Main) must match the file name exactly.",
        line: 1,
      },
      {
        stageLabel: "Enter main()",
        detail: "Execution begins inside main(), everything the program does happens between these braces.",
        line: 2,
      },
      {
        stageLabel: "Initialize",
        detail: "n is set to 29 and isPrime starts as true. The loop will try dividing n by each integer i starting from 2.",
        line: 3,
      },
      {
        stageLabel: "Check i * i <= n (i=2)",
        detail: "i * i = 4, which is <= 29, so the loop body runs for i = 2.",
        line: 5,
      },
      {
        stageLabel: "Check n % i == 0 (i=2)",
        detail: "29 % 2 = 1, not 0, not divisible by 2.",
        line: 6,
      },
      {
        stageLabel: "Check i * i <= n (i=3)",
        detail: "i * i = 9, which is <= 29, so the loop body runs for i = 3.",
        line: 5,
      },
      {
        stageLabel: "Check n % i == 0 (i=3)",
        detail: "29 % 3 = 2, not 0, not divisible by 3.",
        line: 6,
      },
      {
        stageLabel: "Check i * i <= n (i=4)",
        detail: "i * i = 16, which is <= 29, so the loop body runs for i = 4.",
        line: 5,
      },
      {
        stageLabel: "Check n % i == 0 (i=4)",
        detail: "29 % 4 = 1, not 0, not divisible by 4.",
        line: 6,
      },
      {
        stageLabel: "Check i * i <= n (i=5)",
        detail: "i * i = 25, which is <= 29, so the loop body runs for i = 5.",
        line: 5,
      },
      {
        stageLabel: "Check n % i == 0 (i=5)",
        detail: "29 % 5 = 4, not 0, not divisible by 5.",
        line: 6,
      },
      {
        stageLabel: "Loop Condition Fails",
        detail: "i becomes 6. i * i = 36 > 29, so i * i <= n is false and the loop ends. No divisor was ever found.",
        line: 5,
      },
      {
        stageLabel: "Print Result",
        detail: "isPrime is still true, so the program prints that 29 is prime.",
        line: 12,
        output: "29 is prime",
      },
      {
        stageLabel: "End of Program",
        detail: "main() is void and has no return statement, once println finishes, the closing } ends the method and the program exits.",
        line: 16,
        output: "29 is prime",
      },
    ],
    python: [
      {
        stageLabel: "Initialize",
        detail: "n is set to 29, is_prime starts as True, and i starts at 2. The loop will try dividing n by each candidate i.",
        line: 1,
      },
      {
        stageLabel: "Check i * i <= n (i=2)",
        detail: "i * i = 4, which is <= 29, so the while loop body runs for i = 2.",
        line: 4,
      },
      {
        stageLabel: "Check n % i == 0 (i=2)",
        detail: "29 % 2 = 1, not 0, not divisible by 2. i becomes 3.",
        line: 5,
      },
      {
        stageLabel: "Check i * i <= n (i=3)",
        detail: "i * i = 9, which is <= 29, so the while loop body runs for i = 3.",
        line: 4,
      },
      {
        stageLabel: "Check n % i == 0 (i=3)",
        detail: "29 % 3 = 2, not 0, not divisible by 3. i becomes 4.",
        line: 5,
      },
      {
        stageLabel: "Check i * i <= n (i=4)",
        detail: "i * i = 16, which is <= 29, so the while loop body runs for i = 4.",
        line: 4,
      },
      {
        stageLabel: "Check n % i == 0 (i=4)",
        detail: "29 % 4 = 1, not 0, not divisible by 4. i becomes 5.",
        line: 5,
      },
      {
        stageLabel: "Check i * i <= n (i=5)",
        detail: "i * i = 25, which is <= 29, so the while loop body runs for i = 5.",
        line: 4,
      },
      {
        stageLabel: "Check n % i == 0 (i=5)",
        detail: "29 % 5 = 4, not 0, not divisible by 5. i becomes 6.",
        line: 5,
      },
      {
        stageLabel: "Loop Condition Fails",
        detail: "i is now 6. i * i = 36, which is greater than 29, so the while condition is False and the loop ends. No divisor was ever found.",
        line: 4,
      },
      {
        stageLabel: "Print Result",
        detail: "is_prime is still True, so the program prints that 29 is prime.",
        line: 11,
        output: "29 is prime",
      },
    ],
  },

  quiz: {
    c: [
      {
        question: "What is a prime number?",
        options: [
          "A number divisible only by 1 and itself, and greater than 1",
          "Any odd number",
          "A number with no repeated digits",
          "Any number divisible by 2",
        ],
        answerIndex: 0,
        explanation: "A prime number has exactly two positive divisors: 1 and itself.",
      },
      {
        question: "Why does the loop only check divisors up to i * i <= n instead of i <= n?",
        options: [
          "It's just a stylistic choice",
          "If n has a divisor greater than √n, it must pair with a divisor smaller than √n, so checking beyond √n is redundant",
          "C requires loop bounds to use multiplication",
          "It avoids integer overflow",
        ],
        answerIndex: 1,
        explanation: "Any factor pair (a, b) with a * b = n must have at least one factor <= √n, so testing further is unnecessary.",
      },
      {
        question: "Why is 1 not considered a prime number?",
        options: [
          "It's too small to matter",
          "By definition a prime has exactly two distinct positive divisors (1 and itself); 1 has only one",
          "It's an even number",
          "It causes a divide-by-zero error in this program",
        ],
        answerIndex: 1,
        explanation: "1's only divisor is itself, so it fails the 'exactly two divisors' requirement.",
      },
      {
        question: "What does the `break;` statement do in this program?",
        options: [
          "Restarts the loop from i = 2",
          "Ends the entire program immediately",
          "Exits the for loop as soon as a divisor is found, since no further checking is needed",
          "Skips the current value of i and continues",
        ],
        answerIndex: 2,
        explanation: "Once a divisor is found, n is known to be composite, so the loop can stop early.",
      },
      {
        question: "What is the time complexity of this trial-division primality test for a number n?",
        options: ["O(√n)", "O(n)", "O(log n)", "O(n^2)"],
        answerIndex: 0,
        explanation: "The loop only checks divisors up to √n before stopping, so in the worst case (n is actually prime) it does about √n iterations.",
      },
    ],
    cpp: [
      {
        question: "What is a prime number?",
        options: [
          "A number divisible only by 1 and itself, and greater than 1",
          "Any odd number",
          "A number with no repeated digits",
          "Any number divisible by 2",
        ],
        answerIndex: 0,
        explanation: "A prime number has exactly two positive divisors: 1 and itself.",
      },
      {
        question: "Why does the loop only check divisors up to i * i <= n instead of i <= n?",
        options: [
          "It's just a stylistic choice",
          "If n has a divisor greater than √n, it must pair with a divisor smaller than √n, so checking beyond √n is redundant",
          "C++ requires loop bounds to use multiplication",
          "It avoids integer overflow",
        ],
        answerIndex: 1,
        explanation: "Any factor pair (a, b) with a * b = n must have at least one factor <= √n.",
      },
      {
        question: "Which of these is the only even prime number?",
        options: ["0", "1", "2", "4"],
        answerIndex: 2,
        explanation: "Every other even number is divisible by 2 and by itself, giving it three divisors instead of two.",
      },
      {
        question: "What type is `isPrime` declared as in this C++ program?",
        options: ["int", "bool", "char", "string"],
        answerIndex: 1,
        explanation: "isPrime holds a true/false flag, so it's declared as bool.",
      },
      {
        question: "What is the time complexity of this trial-division primality test for a number n?",
        options: ["O(√n)", "O(n)", "O(log n)", "O(n^2)"],
        answerIndex: 0,
        explanation: "The loop only checks divisors up to √n before stopping, so in the worst case (n is actually prime) it does about √n iterations.",
      },
    ],
    java: [
      {
        question: "What is a prime number?",
        options: [
          "A number divisible only by 1 and itself, and greater than 1",
          "Any odd number",
          "A number with no repeated digits",
          "Any number divisible by 2",
        ],
        answerIndex: 0,
        explanation: "A prime number has exactly two positive divisors: 1 and itself.",
      },
      {
        question: "Why does the loop only check divisors up to i * i <= n instead of i <= n?",
        options: [
          "It's just a stylistic choice",
          "If n has a divisor greater than √n, it must pair with a divisor smaller than √n, so checking beyond √n is redundant",
          "Java requires loop bounds to use multiplication",
          "It avoids integer overflow",
        ],
        answerIndex: 1,
        explanation: "Any factor pair (a, b) with a * b = n must have at least one factor <= √n.",
      },
      {
        question: "Which of these is the only even prime number?",
        options: ["0", "1", "2", "4"],
        answerIndex: 2,
        explanation: "Every other even number is divisible by 2 and by itself, giving it three divisors instead of two.",
      },
      {
        question: "What type is `isPrime` declared as in this Java program?",
        options: ["int", "Boolean", "boolean", "bit"],
        answerIndex: 2,
        explanation: "isPrime holds a true/false flag, declared with the primitive type boolean.",
      },
      {
        question: "What is the time complexity of this trial-division primality test for a number n?",
        options: ["O(√n)", "O(n)", "O(log n)", "O(n^2)"],
        answerIndex: 0,
        explanation: "The loop only checks divisors up to √n before stopping, so in the worst case (n is actually prime) it does about √n iterations.",
      },
    ],
    python: [
      {
        question: "What is a prime number?",
        options: [
          "A number divisible only by 1 and itself, and greater than 1",
          "Any odd number",
          "A number with no repeated digits",
          "Any number divisible by 2",
        ],
        answerIndex: 0,
        explanation: "A prime number has exactly two positive divisors: 1 and itself.",
      },
      {
        question: "Why does the loop only check divisors up to i * i <= n instead of i <= n?",
        options: [
          "It's just a stylistic choice",
          "If n has a divisor greater than √n, it must pair with a divisor smaller than √n, so checking beyond √n is redundant",
          "Python requires loop bounds to use multiplication",
          "It avoids integer overflow",
        ],
        answerIndex: 1,
        explanation: "Any factor pair (a, b) with a * b = n must have at least one factor <= √n.",
      },
      {
        question: "In this Python program, which construct repeats the divisibility check instead of a for loop?",
        options: [
          "a for i in range() loop",
          "a while loop with a manual i += 1",
          "recursion",
          "a list comprehension",
        ],
        answerIndex: 1,
        explanation: "The program uses `while i * i <= n:` and increments i by hand inside the loop body.",
      },
      {
        question: "Why is 2 the only even prime number?",
        options: [
          "Because 2 isn't really prime",
          "Every other even number is divisible by 2 and by itself, giving it three divisors instead of two",
          "Because Python treats even numbers specially",
          "It isn't, 4 is also prime",
        ],
        answerIndex: 1,
        explanation: "Any even number greater than 2 has 1, 2, itself, and possibly more as divisors.",
      },
      {
        question: "What is the time complexity of this trial-division primality test for a number n?",
        options: ["O(√n)", "O(n)", "O(log n)", "O(n^2)"],
        answerIndex: 0,
        explanation: "The loop only checks divisors up to √n before stopping, so in the worst case (n is actually prime) it does about √n iterations.",
      },
    ],
  },

  match: {
    c: [
      { id: "prime", term: "prime number", definition: "A natural number greater than 1 with no positive divisors other than 1 and itself" },
      { id: "trial", term: "trial division", definition: "Testing whether a number is divisible by each candidate divisor in turn" },
      { id: "sqrtopt", term: "i * i <= n", definition: "Loop condition that limits checks to divisors up to √n" },
      { id: "composite", term: "composite number", definition: "A natural number greater than 1 that is not prime" },
      { id: "breakkw", term: "break", definition: "Exits the loop immediately once a divisor is found" },
    ],
    cpp: [
      { id: "prime", term: "prime number", definition: "A natural number greater than 1 with no positive divisors other than 1 and itself" },
      { id: "trial", term: "trial division", definition: "Testing whether a number is divisible by each candidate divisor in turn" },
      { id: "sqrtopt", term: "i * i <= n", definition: "Loop condition that limits checks to divisors up to √n" },
      { id: "composite", term: "composite number", definition: "A natural number greater than 1 that is not prime" },
      { id: "boolflag", term: "bool isPrime", definition: "Boolean flag that stays true unless a divisor is found" },
    ],
    java: [
      { id: "prime", term: "prime number", definition: "A natural number greater than 1 with no positive divisors other than 1 and itself" },
      { id: "trial", term: "trial division", definition: "Testing whether a number is divisible by each candidate divisor in turn" },
      { id: "sqrtopt", term: "i * i <= n", definition: "Loop condition that limits checks to divisors up to √n" },
      { id: "composite", term: "composite number", definition: "A natural number greater than 1 that is not prime" },
      { id: "boolflag", term: "boolean isPrime", definition: "Boolean flag that stays true unless a divisor is found" },
    ],
    python: [
      { id: "prime", term: "prime number", definition: "A natural number greater than 1 with no positive divisors other than 1 and itself" },
      { id: "trial", term: "trial division", definition: "Testing whether a number is divisible by each candidate divisor in turn" },
      { id: "sqrtopt", term: "i * i <= n", definition: "Loop condition that limits checks to divisors up to √n" },
      { id: "composite", term: "composite number", definition: "A natural number greater than 1 that is not prime" },
      { id: "flagreset", term: "is_prime = False", definition: "Reassigns the flag once a divisor is found that divides n evenly" },
    ],
  },

  complexity: {
    time: "O(√n)",
    space: "O(1)",
    explanation:
      "Checking primality by trial division only needs to test candidate divisors from 2 up to √n. If n had a divisor larger than √n, it would have to pair with a divisor smaller than √n (since their product is n), and that smaller divisor would already have been caught earlier in the loop. So testing up to √n is enough to catch every possible factorization, cutting the work from roughly n checks down to roughly √n checks.",
    proof: `Claim: if n is composite, it has a divisor d with 1 < d <= sqrt(n).

Proof of claim: suppose n is composite, so n = a * b for integers 1 < a, b < n.
Suppose, for contradiction, that both a > sqrt(n) and b > sqrt(n).
Then a * b > sqrt(n) * sqrt(n) = n, contradicting n = a * b.
So at least one of a, b must be <= sqrt(n). Call it d.

Time complexity
---------------
Let T(n) be the number of divisibility checks (n % i == 0) the algorithm
performs.
By the claim above, if n has any divisor other than 1 and itself, one of
those divisors is <= sqrt(n). So it suffices to test i = 2, 3, ..., floor(sqrt(n));
if none of these divide n, n is prime.
The loop runs while i * i <= n, i.e. for i = 2 up to floor(sqrt(n)), performing
one constant-time check per iteration.
So T(n) = floor(sqrt(n)) - 1.

Definition (Big-O): f(n) = O(g(n)) iff there exist constants c > 0, n0 >= 0
such that f(n) <= c * g(n) for all n >= n0.

Choose g(n) = sqrt(n), c = 1, n0 = 4:
  T(n) = floor(sqrt(n)) - 1 <= sqrt(n) = c * g(n)  for all n >= 4.
The inequality holds for every n >= 4, so T(n) = O(sqrt(n)). QED.

Space complexity
-----------------
Let S(n) be the extra memory used beyond the input n.
The algorithm stores a constant number of variables, n, isPrime, and the
loop counter i, regardless of how large n is. No array, list, or recursive
call stack whose size depends on n is ever allocated.
So S(n) = c for a constant c, and by the same substitution (g(n)=1, c=c,
n0=0), S(n) = O(1). QED.

Why this matters: naive trial division up to n (checking every i from 2 to
n - 1) would be O(n). Stopping at sqrt(n) is a quadratic-to-square-root
speedup, for n = 1,000,000 that's roughly 1,000 checks instead of roughly
1,000,000.`,
  },
};
