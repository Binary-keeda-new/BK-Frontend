import type { TopicContent } from "@/features/visualizer/lib/content-types";

export const evenOddContent: TopicContent = {
  fileName: {
    c: "even_odd.c",
    cpp: "even_odd.cpp",
    java: "Main.java",
    python: "even_odd.py",
  },

  code: {
    c: `#include <stdio.h>

int main() {
    int num = 7;
    if (num % 2 == 0) {
        printf("Even\\n");
    } else {
        printf("Odd\\n");
    }
    return 0;
}`,
    cpp: `#include <iostream>
using namespace std;

int main() {
    int num = 7;
    if (num % 2 == 0) {
        cout << "Even" << endl;
    } else {
        cout << "Odd" << endl;
    }
    return 0;
}`,
    java: `public class Main {
    public static void main(String[] args) {
        int num = 7;
        if (num % 2 == 0) {
            System.out.println("Even");
        } else {
            System.out.println("Odd");
        }
    }
}`,
    python: `num = 7

if num % 2 == 0:
    print("Even")
else:
    print("Odd")`,
  },

  pipeline: {
    c: [
      {
        stageLabel: "Write Source Code",
        detail: "even_odd.c is written using <stdio.h>, the C standard library header for input/output.",
        line: 1,
      },
      {
        stageLabel: "Enter main()",
        detail: "Execution begins inside main(), everything the program does happens between these braces.",
        line: 3,
      },
      {
        stageLabel: "Declare num",
        detail: "num is declared and set to 7.",
        line: 4,
      },
      {
        stageLabel: "Evaluate Condition",
        detail: "num % 2 computes the remainder of 7 divided by 2, which is 1. Since 1 is not equal to 0, the condition num % 2 == 0 is false, so the else branch will run.",
        line: 5,
      },
      {
        stageLabel: "Execute Branch & Output",
        detail: 'The else branch runs: printf("Odd\\n") writes the result to the stdout buffer, which is then flushed to the terminal.',
        line: 8,
        output: "Odd",
      },
      {
        stageLabel: "Return 0 (Success)",
        detail: "return 0; hands control back to the OS, reporting a successful exit code.",
        line: 10,
        output: "Odd",
      },
      {
        stageLabel: "End of Program",
        detail: "The closing } marks the end of main(), there's no more code left to run.",
        line: 11,
        output: "Odd",
      },
    ],
    cpp: [
      {
        stageLabel: "Write Source Code",
        detail: "even_odd.cpp is written using <iostream>, which provides cout for console output.",
        line: 1,
      },
      {
        stageLabel: "Enter main()",
        detail: "Execution begins inside main(), everything the program does happens between these braces.",
        line: 4,
      },
      {
        stageLabel: "Declare num",
        detail: "num is declared and set to 7.",
        line: 5,
      },
      {
        stageLabel: "Evaluate Condition",
        detail: "num % 2 computes the remainder of 7 divided by 2, which is 1. Since 1 is not equal to 0, the condition num % 2 == 0 is false, so the else branch will run.",
        line: 6,
      },
      {
        stageLabel: "Execute Branch & Output",
        detail: 'The else branch runs: cout << "Odd" << endl streams the result to standard output and flushes the buffer.',
        line: 9,
        output: "Odd",
      },
      {
        stageLabel: "Return 0 (Success)",
        detail: "return 0; hands control back to the OS, reporting a successful exit code.",
        line: 11,
        output: "Odd",
      },
      {
        stageLabel: "End of Program",
        detail: "The closing } marks the end of main(), there's no more code left to run.",
        line: 12,
        output: "Odd",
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
        stageLabel: "Declare num",
        detail: "num is declared and set to 7.",
        line: 3,
      },
      {
        stageLabel: "Evaluate Condition",
        detail: "num % 2 computes the remainder of 7 divided by 2, which is 1. Since 1 is not equal to 0, the condition num % 2 == 0 is false, so the else branch will run.",
        line: 4,
      },
      {
        stageLabel: "Execute Branch & Output",
        detail: 'The else branch runs: System.out.println("Odd") writes the result to standard output.',
        line: 7,
        output: "Odd",
      },
      {
        stageLabel: "End of Program",
        detail: "The closing } ends main(). Java methods declared void don't need an explicit return, control simply falls off the end of the method.",
        line: 9,
        output: "Odd",
      },
    ],
    python: [
      {
        stageLabel: "Declare num",
        detail: "num is assigned the value 7.",
        line: 1,
      },
      {
        stageLabel: "Evaluate Condition",
        detail: "num % 2 computes the remainder of 7 divided by 2, which is 1. Since 1 is not equal to 0, the condition num % 2 == 0 is false, so the else branch will run.",
        line: 3,
      },
      {
        stageLabel: "Execute Branch & Output",
        detail: 'The else branch runs: print("Odd") writes the result to standard output immediately.',
        line: 6,
        output: "Odd",
      },
    ],
  },

  quiz: {
    c: [
      {
        question: "What does the expression `7 % 2` evaluate to in C?",
        options: ["0", "1", "2", "3.5"],
        answerIndex: 1,
        explanation: "% is the modulo operator, it returns the remainder of integer division. 7 / 2 = 3 remainder 1.",
      },
      {
        question: "In C, what does `-7 % 2` evaluate to?",
        options: ["1", "-1", "0", "-3"],
        answerIndex: 1,
        explanation: "Since C99, % truncates toward zero, so the result takes the sign of the dividend: -7 % 2 == -1.",
      },
      {
        question: "Which expression correctly checks evenness using bitwise AND in C?",
        options: ["num & 1 == 0", "(num & 1) == 0", "num | 1 == 0", "num ^ 1 == 0"],
        answerIndex: 1,
        explanation: "In C, == has higher precedence than &, so without parentheses, num & 1 == 0 is parsed as num & (1 == 0). Parentheses are required.",
      },
      {
        question: "What does `if (num % 2 == 0)` do when num is 0?",
        options: ["Prints Even, since 0 % 2 == 0", "Prints Odd", "Causes a compile error", "Never runs"],
        answerIndex: 0,
        explanation: "0 is even: 0 % 2 evaluates to 0, so the condition is true.",
      },
      {
        question: "Why is checking `num & 1` generally faster than `num % 2` on most hardware, even though they give the same answer for evenness?",
        options: [
          "A bitwise AND is typically a single, very fast CPU instruction, while modulo often involves a division circuit that's slower",
          "They are never actually equivalent",
          "& only works on even numbers",
          "% is a syntax error for integers in C",
        ],
        answerIndex: 0,
        explanation: "Bitwise AND directly inspects the lowest bit (1 = odd, 0 = even) using fast dedicated hardware, while modulo generally relies on integer division, which many CPUs implement more slowly.",
      },
    ],
    cpp: [
      {
        question: "What does the expression `7 % 2` evaluate to in C++?",
        options: ["0", "1", "2", "3.5"],
        answerIndex: 1,
        explanation: "% returns the remainder of integer division. 7 / 2 = 3 remainder 1.",
      },
      {
        question: "What does `-7 % 2` evaluate to in C++ (C++11 and later)?",
        options: ["1", "-1", "0", "-3"],
        answerIndex: 1,
        explanation: "Since C++11, integer division truncates toward zero, so % takes the sign of the dividend: -7 % 2 == -1.",
      },
      {
        question: "Which expression correctly checks evenness using bitwise AND in C++?",
        options: ["num & 1 == 0", "(num & 1) == 0", "num || 1 == 0", "num ^ 1 == 0"],
        answerIndex: 1,
        explanation: "== binds tighter than & in C++, so parentheses are required around (num & 1) before comparing it to 0.",
      },
      {
        question: 'What is printed by `cout << (7 % 2);`?',
        options: ["1", "0", "3", "3.5"],
        answerIndex: 0,
        explanation: "7 % 2 evaluates to 1, the remainder of 7 divided by 2.",
      },
      {
        question: "In C++, what type does `7 % 2` produce, and could you use % on two doubles like `7.5 % 2.0`?",
        options: [
          "It produces an int here, and no, the built-in % operator requires integral operands; use fmod() for floating-point remainders",
          "It produces a double, and % works fine on any numeric type",
          "It's always a compile error regardless of operand types",
          "% only works on char types in C++",
        ],
        answerIndex: 0,
        explanation: "C++'s % is defined only for integral types; dividing floating-point values by remainder requires the standard library function fmod() (or std::remainder).",
      },
    ],
    java: [
      {
        question: "What does the expression `7 % 2` evaluate to in Java?",
        options: ["0", "1", "2", "3.5"],
        answerIndex: 1,
        explanation: "% returns the remainder of integer division. 7 / 2 = 3 remainder 1.",
      },
      {
        question: "What does `-7 % 2` evaluate to in Java?",
        options: ["1", "-1", "0", "-3"],
        answerIndex: 1,
        explanation: "Java's % takes the sign of the dividend (like C and C++), so -7 % 2 == -1.",
      },
      {
        question: "Which expression correctly checks evenness using bitwise AND in Java?",
        options: ["num & 1 == 0", "(num & 1) == 0", "num | 1 == 0", "num ^ 1 == 0"],
        answerIndex: 1,
        explanation: "== has higher precedence than & in Java too, so (num & 1) == 0 needs the parentheses to compile with the intended meaning.",
      },
      {
        question: "What does `if (num % 2 == 0)` print when num is 7 and the else branch prints \"Odd\"?",
        options: ["Even", "Odd", "Nothing", "A compile error"],
        answerIndex: 1,
        explanation: "7 % 2 == 1, so the condition is false and the else branch, printing \"Odd\", runs.",
      },
      {
        question: "Does Java's % operator work on double values, e.g. `7.5 % 2.0`?",
        options: [
          "Yes, unlike C/C++, Java's % is defined for floating-point types too, returning the floating-point remainder",
          "No, Java has no modulo operator at all",
          "Only if both operands are cast to int first",
          "It always returns 0 for doubles",
        ],
        answerIndex: 0,
        explanation: "Java extends % to work on float and double as well as integer types, computing the IEEE floating-point remainder directly, no separate fmod()-style function is needed.",
      },
    ],
    python: [
      {
        question: "What does the expression `7 % 2` evaluate to in Python?",
        options: ["0", "1", "2", "3.5"],
        answerIndex: 1,
        explanation: "% returns the remainder of division. 7 divided by 2 leaves a remainder of 1.",
      },
      {
        question: "What does `-7 % 2` evaluate to in Python?",
        options: ["1", "-1", "0", "-3"],
        answerIndex: 0,
        explanation: "Python's % always returns a result with the same sign as the divisor. Since the divisor 2 is positive, -7 % 2 == 1, unlike C, C++, and Java, which give -1.",
      },
      {
        question: "Does `num & 1 == 0` need extra parentheses to correctly check evenness in Python, unlike in C?",
        options: [
          "Yes, same precedence issue as C",
          "No, in Python, & has higher precedence than ==, so it already groups as (num & 1) == 0",
          "No, Python doesn't support &",
          "Yes, because Python evaluates right-to-left",
        ],
        answerIndex: 1,
        explanation: "Python's operator precedence puts & above comparisons (the opposite of C/C++/Java), so num & 1 == 0 already parses as (num & 1) == 0.",
      },
      {
        question: 'What does this script print?\nnum = 7\nif num % 2 == 0:\n    print("Even")\nelse:\n    print("Odd")',
        options: ["Even", "Odd", "7", "Nothing"],
        answerIndex: 1,
        explanation: "7 % 2 evaluates to 1, so the condition is false and the else branch prints \"Odd\".",
      },
      {
        question: "What does Python's % return for `-7 % 3`, and why does it differ from C's result for the same expression?",
        options: [
          "2, Python's % always returns a result with the same sign as the divisor, unlike C's truncating behavior which would give -1",
          "-1, identical to C",
          "-7, since Python ignores the divisor's sign entirely",
          "It raises an error for negative operands",
        ],
        answerIndex: 0,
        explanation: "Python defines % to follow the sign of the divisor (floor division semantics), so -7 % 3 == 2, whereas C/C++/Java truncate toward zero and would give -1.",
      },
    ],
  },

  match: {
    c: [
      { id: "mod", term: "%", definition: "Modulo operator, returns the remainder of integer division" },
      { id: "bitand", term: "num & 1", definition: "Bitwise AND with 1, isolates the lowest bit (1 = odd, 0 = even)" },
      { id: "ifelse", term: "if / else", definition: "Branching construct that runs one of two blocks based on a condition" },
      { id: "eqop", term: "==", definition: "Equality comparison operator" },
      { id: "precedence", term: "(num & 1) == 0", definition: "Needs parentheses in C, because == binds tighter than &" },
    ],
    cpp: [
      { id: "mod", term: "%", definition: "Modulo operator, returns the remainder of integer division" },
      { id: "bitand", term: "num & 1", definition: "Bitwise AND with 1, isolates the lowest bit (1 = odd, 0 = even)" },
      { id: "ifelse", term: "if / else", definition: "Branching construct that runs one of two blocks based on a condition" },
      { id: "eqop", term: "==", definition: "Equality comparison operator" },
      { id: "precedence", term: "(num & 1) == 0", definition: "Needs parentheses in C++, because == binds tighter than &" },
    ],
    java: [
      { id: "mod", term: "%", definition: "Modulo operator, returns the remainder of integer division" },
      { id: "bitand", term: "num & 1", definition: "Bitwise AND with 1, isolates the lowest bit (1 = odd, 0 = even)" },
      { id: "ifelse", term: "if / else", definition: "Branching construct that runs one of two blocks based on a condition" },
      { id: "eqop", term: "==", definition: "Equality comparison operator" },
      { id: "precedence", term: "(num & 1) == 0", definition: "Needs parentheses in Java, because == binds tighter than &" },
    ],
    python: [
      { id: "mod", term: "%", definition: "Modulo operator, returns a remainder with the same sign as the divisor" },
      { id: "bitand", term: "num & 1", definition: "Bitwise AND with 1, isolates the lowest bit (1 = odd, 0 = even)" },
      { id: "ifelse", term: "if / elif / else", definition: "Branching construct that runs one block based on a condition" },
      { id: "eqop", term: "==", definition: "Equality comparison operator" },
      { id: "precedence", term: "num & 1 == 0", definition: "Already groups as (num & 1) == 0 in Python, since & binds tighter than ==" },
    ],
  },

  complexity: {
    time: "O(1)",
    space: "O(1)",
    explanation:
      "Checking even/odd performs one modulo (or bitwise AND) operation and one comparison, regardless of what the number is, there's no loop and no recursion. For fixed-width integer types (e.g. 32-bit or 64-bit ints), a single % or & on hardware registers takes a fixed number of CPU cycles no matter the value, so the running time and memory used don't grow with the size of the number.",
    proof: `Let n denote the magnitude of the input number (the value being tested).

Time complexity
---------------
Let T(n) be the number of elementary operations executed.
The program executes exactly k fixed instructions:
  1 modulo (or bitwise AND) operation: num % 2 (or num & 1)
  1 equality comparison against 0
  1 branch to the matching print statement
So T(n) = k for every n, where k is a small constant (k = 3 here).
This holds because num is stored in a fixed-width machine word (e.g. 32 or 64
bits); the CPU's modulo/AND instruction operates on that whole word in one
step, independent of the number's magnitude.

Definition (Big-O): f(n) = O(g(n)) iff there exist constants c > 0 and n0 >= 0
such that f(n) <= c * g(n) for all n >= n0.

Choose g(n) = 1, c = k, n0 = 0:
  T(n) = k = k * 1 = c * g(n)  for all n >= 0.
The inequality holds for every n, so T(n) = O(1). QED.

Space complexity
-----------------
Let S(n) be the memory used beyond the input.
The only memory consumed is one fixed-width integer variable (num) and the
program's fixed stack frame, no data structure whose size depends on n is
ever allocated.
So S(n) = c' for a constant c', and by the same substitution (g(n)=1, c=c',
n0=0) we get S(n) = O(1). QED.

Why this matters: this is the same O(1) floor as Hello World, the condition
check itself is free; what will start costing you time, in topics like Loops
and Fibonacci, is repeating work proportional to n.`,
  },
};
