import type { TopicContent } from "@/features/visualizer/lib/content-types";

export const operatorPrecedenceContent: TopicContent = {
  fileName: {
    c: "precedence.c",
    cpp: "precedence.cpp",
    java: "Main.java",
    python: "precedence.py",
  },

  code: {
    c: `#include <stdio.h>

int main() {
    int result = 2 + 3 * 4 - 1;
    printf("%d\\n", result);
    return 0;
}`,
    cpp: `#include <iostream>
using namespace std;

int main() {
    int result = 2 + 3 * 4 - 1;
    cout << result << endl;
    return 0;
}`,
    java: `public class Main {
    public static void main(String[] args) {
        int result = 2 + 3 * 4 - 1;
        System.out.println(result);
    }
}`,
    python: `result = 2 + 3 * 4 - 1
print(result)`,
  },

  pipeline: {
    c: [
      {
        stageLabel: "Write Source Code",
        detail: "precedence.c is written using <stdio.h>, the C standard library header for input/output.",
        line: 1,
      },
      {
        stageLabel: "Enter main()",
        detail: "Execution begins inside main(), everything the program does happens between these braces.",
        line: 3,
      },
      {
        stageLabel: "Evaluate 3 * 4",
        detail: "Multiplication has higher precedence than addition or subtraction, so it's evaluated first, regardless of left-to-right position: 3 * 4 = 12.",
        line: 4,
      },
      {
        stageLabel: "Evaluate 2 + 12",
        detail: "Addition and subtraction have equal precedence, so they're evaluated left-to-right. Addition comes first: 2 + 12 = 14.",
        line: 4,
      },
      {
        stageLabel: "Evaluate 14 - 1",
        detail: "Continuing left-to-right: 14 - 1 = 13.",
        line: 4,
      },
      {
        stageLabel: "Assign to result",
        detail: "result now holds 13. The entire right-hand side was reduced to a single value before the assignment happened.",
        line: 4,
      },
      {
        stageLabel: "Print result",
        detail: "printf reads result and writes it to stdout.",
        line: 5,
        output: "13",
      },
      {
        stageLabel: "Return 0 (Success)",
        detail: "return 0; hands control back to the OS, reporting a successful exit code.",
        line: 6,
        output: "13",
      },
      {
        stageLabel: "End of Program",
        detail: "The closing } marks the end of main(), there's no more code left to run.",
        line: 7,
        output: "13",
      },
    ],
    cpp: [
      {
        stageLabel: "Write Source Code",
        detail: "precedence.cpp is written using <iostream>, which provides cout for console output.",
        line: 1,
      },
      {
        stageLabel: "Enter main()",
        detail: "Execution begins inside main(), everything the program does happens between these braces.",
        line: 4,
      },
      {
        stageLabel: "Evaluate 3 * 4",
        detail: "Multiplication has higher precedence than addition or subtraction, so it's evaluated first, regardless of left-to-right position: 3 * 4 = 12.",
        line: 5,
      },
      {
        stageLabel: "Evaluate 2 + 12",
        detail: "Addition and subtraction have equal precedence, so they're evaluated left-to-right. Addition comes first: 2 + 12 = 14.",
        line: 5,
      },
      {
        stageLabel: "Evaluate 14 - 1",
        detail: "Continuing left-to-right: 14 - 1 = 13.",
        line: 5,
      },
      {
        stageLabel: "Assign to result",
        detail: "result now holds 13. The entire right-hand side was reduced to a single value before the assignment happened.",
        line: 5,
      },
      {
        stageLabel: "Print result",
        detail: "cout streams result to standard output.",
        line: 6,
        output: "13",
      },
      {
        stageLabel: "Return 0 (Success)",
        detail: "return 0; hands control back to the OS, reporting a successful exit code.",
        line: 7,
        output: "13",
      },
      {
        stageLabel: "End of Program",
        detail: "The closing } marks the end of main(), there's no more code left to run.",
        line: 8,
        output: "13",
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
        stageLabel: "Evaluate 3 * 4",
        detail: "Multiplication has higher precedence than addition or subtraction, so it's evaluated first, regardless of left-to-right position: 3 * 4 = 12.",
        line: 3,
      },
      {
        stageLabel: "Evaluate 2 + 12",
        detail: "Addition and subtraction have equal precedence, so they're evaluated left-to-right. Addition comes first: 2 + 12 = 14.",
        line: 3,
      },
      {
        stageLabel: "Evaluate 14 - 1",
        detail: "Continuing left-to-right: 14 - 1 = 13.",
        line: 3,
      },
      {
        stageLabel: "Assign to result",
        detail: "result now holds 13. The entire right-hand side was reduced to a single value before the assignment happened.",
        line: 3,
      },
      {
        stageLabel: "Print result",
        detail: "System.out.println reads result and writes it to standard output.",
        line: 4,
        output: "13",
      },
      {
        stageLabel: "End of Program",
        detail: "The closing } ends main(). Java methods declared void don't need an explicit return, control simply falls off the end of the method.",
        line: 5,
        output: "13",
      },
    ],
    python: [
      {
        stageLabel: "Write Source Code",
        detail: "precedence.py is written. There's no required main() function or build step to get started.",
        line: 1,
      },
      {
        stageLabel: "Evaluate 3 * 4",
        detail: "Multiplication has higher precedence than addition or subtraction, so it's evaluated first, regardless of left-to-right position: 3 * 4 = 12.",
        line: 1,
      },
      {
        stageLabel: "Evaluate 2 + 12",
        detail: "Addition and subtraction have equal precedence, so they're evaluated left-to-right. Addition comes first: 2 + 12 = 14.",
        line: 1,
      },
      {
        stageLabel: "Evaluate 14 - 1",
        detail: "Continuing left-to-right: 14 - 1 = 13.",
        line: 1,
      },
      {
        stageLabel: "Assign to result",
        detail: "result now holds 13. Python evaluates the entire right-hand side before binding the name.",
        line: 1,
      },
      {
        stageLabel: "Print result",
        detail: "print() reads result and writes it to standard output.",
        line: 2,
        output: "13",
      },
    ],
  },

  quiz: {
    c: [
      {
        question: "What is the result of `2 + 3 * 4`?",
        options: ["20", "14", "24", "9"],
        answerIndex: 1,
        explanation: "* binds tighter than +, so 3 * 4 = 12 is computed first, then 2 + 12 = 14.",
      },
      {
        question: "How do you force addition to happen before multiplication in `2 + 3 * 4`?",
        options: ["You can't", "Use parentheses: (2 + 3) * 4", "Add spaces around +", "Swap the operand order"],
        answerIndex: 1,
        explanation: "Parentheses have the highest precedence and override the default evaluation order.",
      },
      {
        question: "For operators with EQUAL precedence, like + and -, in what order are they evaluated?",
        options: ["Right-to-left", "Left-to-right", "Whichever is faster for the compiler", "Randomly"],
        answerIndex: 1,
        explanation: "+ and - are left-associative: with equal precedence, evaluation proceeds left-to-right.",
      },
      {
        question: "Which has higher precedence: `==` (equality) or `&&` (logical AND)?",
        options: ["&& is higher", "== is higher", "They are equal", "Neither can be compared"],
        answerIndex: 1,
        explanation: "Relational/equality operators bind tighter than logical operators, so `a == b && c == d` means `(a == b) && (c == d)`.",
      },
      {
        question: "What does `x & 1 == 0` actually evaluate as in C, due to precedence?",
        options: ["(x & 1) == 0", "x & (1 == 0)", "A syntax error", "Undefined behavior"],
        answerIndex: 1,
        explanation: "== has higher precedence than &, so this surprising gotcha evaluates as x & (1 == 0), a classic C precedence trap.",
      },
    ],
    cpp: [
      {
        question: "What is the result of `2 + 3 * 4`?",
        options: ["20", "14", "24", "9"],
        answerIndex: 1,
        explanation: "* binds tighter than +, so 3 * 4 = 12 is computed first, then 2 + 12 = 14.",
      },
      {
        question: "How do you force addition to happen before multiplication in `2 + 3 * 4`?",
        options: ["You can't", "Use parentheses: (2 + 3) * 4", "Add spaces around +", "Swap the operand order"],
        answerIndex: 1,
        explanation: "Parentheses have the highest precedence and override the default evaluation order.",
      },
      {
        question: "For operators with EQUAL precedence, like + and -, in what order are they evaluated?",
        options: ["Right-to-left", "Left-to-right", "Whichever is faster for the compiler", "Randomly"],
        answerIndex: 1,
        explanation: "+ and - are left-associative: with equal precedence, evaluation proceeds left-to-right.",
      },
      {
        question: "Which has higher precedence: `==` (equality) or `&&` (logical AND)?",
        options: ["&& is higher", "== is higher", "They are equal", "Neither can be compared"],
        answerIndex: 1,
        explanation: "Relational/equality operators bind tighter than logical operators, so `a == b && c == d` means `(a == b) && (c == d)`.",
      },
      {
        question: "In the ternary expression `a ? b : c`, what is the precedence of `?:` relative to `=`?",
        options: ["?: binds tighter than =", "= binds tighter than ?:", "They are equal", "?: cannot be assigned"],
        answerIndex: 0,
        explanation: "The conditional operator binds tighter than assignment, so `x = a ? b : c` assigns the result of the whole ternary to x.",
      },
    ],
    java: [
      {
        question: "What is the result of `2 + 3 * 4`?",
        options: ["20", "14", "24", "9"],
        answerIndex: 1,
        explanation: "* binds tighter than +, so 3 * 4 = 12 is computed first, then 2 + 12 = 14.",
      },
      {
        question: "How do you force addition to happen before multiplication in `2 + 3 * 4`?",
        options: ["You can't", "Use parentheses: (2 + 3) * 4", "Add spaces around +", "Swap the operand order"],
        answerIndex: 1,
        explanation: "Parentheses have the highest precedence and override the default evaluation order.",
      },
      {
        question: "For operators with EQUAL precedence, like + and -, in what order are they evaluated?",
        options: ["Right-to-left", "Left-to-right", "Whichever is faster for the compiler", "Randomly"],
        answerIndex: 1,
        explanation: "+ and - are left-associative: with equal precedence, evaluation proceeds left-to-right.",
      },
      {
        question: "Which has higher precedence: `==` (equality) or `&&` (logical AND)?",
        options: ["&& is higher", "== is higher", "They are equal", "Neither can be compared"],
        answerIndex: 1,
        explanation: "Relational/equality operators bind tighter than logical operators, so `a == b && c == d` means `(a == b) && (c == d)`.",
      },
      {
        question: "In `int x = 5; int y = x++ + ++x;`, does `++` (post/pre-increment) bind tighter than `+`?",
        options: ["Yes, ++ is evaluated before the surrounding +", "No, + always runs first", "They run simultaneously", "This is a compile error"],
        answerIndex: 0,
        explanation: "Postfix/prefix increment have very high precedence, so each ++ resolves before the addition combines the results.",
      },
    ],
    python: [
      {
        question: "What is the result of `2 + 3 * 4`?",
        options: ["20", "14", "24", "9"],
        answerIndex: 1,
        explanation: "* binds tighter than +, so 3 * 4 = 12 is computed first, then 2 + 12 = 14.",
      },
      {
        question: "How do you force addition to happen before multiplication in `2 + 3 * 4`?",
        options: ["You can't", "Use parentheses: (2 + 3) * 4", "Add spaces around +", "Swap the operand order"],
        answerIndex: 1,
        explanation: "Parentheses have the highest precedence and override the default evaluation order.",
      },
      {
        question: "What is `2 ** 3 ** 2` in Python?",
        options: ["64", "512", "36", "A SyntaxError"],
        answerIndex: 1,
        explanation: "** (exponentiation) is right-associative and very high precedence, so it evaluates as 2 ** (3 ** 2) = 2 ** 9 = 512, not (2**3)**2 = 64.",
      },
      {
        question: "Which has lower precedence: `and` or `==`?",
        options: ["`and` is lower", "`==` is lower", "They are equal", "They can't be mixed"],
        answerIndex: 0,
        explanation: "Comparison operators like == bind tighter than the boolean operator `and`, so `a == b and c == d` means `(a == b) and (c == d)`.",
      },
      {
        question: "In `not a == b`, what gets evaluated first?",
        options: ["`not a`, then compared to b", "`a == b`, then negated", "A SyntaxError", "Depends on variable types"],
        answerIndex: 1,
        explanation: "`==` has higher precedence than `not`, so this means `not (a == b)`.",
      },
    ],
  },

  match: {
    c: [
      { id: "parens", term: "()", definition: "Highest precedence, evaluated first, can override all other rules" },
      { id: "muldiv", term: "* / %", definition: "Evaluated before + and -" },
      { id: "addsub", term: "+ -", definition: "Lower precedence than * / %, left-to-right among themselves" },
      { id: "rel", term: "< > <= >=", definition: "Lower precedence than arithmetic operators" },
      { id: "eq", term: "== !=", definition: "Lower precedence than relational operators" },
      { id: "logand", term: "&&", definition: "Lower precedence than == and !=" },
    ],
    cpp: [
      { id: "parens", term: "()", definition: "Highest precedence, evaluated first, can override all other rules" },
      { id: "muldiv", term: "* / %", definition: "Evaluated before + and -" },
      { id: "addsub", term: "+ -", definition: "Lower precedence than * / %, left-to-right among themselves" },
      { id: "rel", term: "< > <= >=", definition: "Lower precedence than arithmetic operators" },
      { id: "eq", term: "== !=", definition: "Lower precedence than relational operators" },
      { id: "logand", term: "&&", definition: "Lower precedence than == and !=" },
    ],
    java: [
      { id: "parens", term: "()", definition: "Highest precedence, evaluated first, can override all other rules" },
      { id: "incdec", term: "++ / --", definition: "Very high precedence, resolved before surrounding arithmetic" },
      { id: "muldiv", term: "* / %", definition: "Evaluated before + and -" },
      { id: "addsub", term: "+ -", definition: "Lower precedence than * / %, left-to-right among themselves" },
      { id: "rel", term: "< > <= >=", definition: "Lower precedence than arithmetic operators" },
      { id: "logand", term: "&&", definition: "Lower precedence than relational and equality operators" },
    ],
    python: [
      { id: "parens", term: "()", definition: "Highest precedence, evaluated first, can override all other rules" },
      { id: "pow", term: "**", definition: "Exponentiation, very high precedence and right-associative" },
      { id: "muldiv", term: "* / // %", definition: "Evaluated before + and -" },
      { id: "addsub", term: "+ -", definition: "Lower precedence than * / // %, left-to-right among themselves" },
      { id: "comp", term: "== < > <= >=", definition: "Lower precedence than arithmetic operators" },
      { id: "boolkw", term: "and / or / not", definition: "Lowest precedence among these, evaluated after all comparisons" },
    ],
  },

  complexity: {
    time: "O(1)",
    space: "O(1)",
    explanation:
      "Evaluating a fixed arithmetic expression like `2 + 3 * 4 - 1` performs a fixed, small number of operations, one multiplication and two additions/subtractions, determined entirely by the expression's structure, not by any input size. Precedence and associativity only decide the ORDER operations happen in; they don't change how many operations there are, so the cost stays constant.",
    proof: `Let n denote the input size. This program has no input, so the argument holds
for any n, it would hold the same way for a longer fixed expression too, as
long as its length doesn't grow with n.

Time complexity
---------------
Let T(n) be the number of elementary arithmetic operations performed.
Evaluating 2 + 3 * 4 - 1 requires exactly 3 binary operations:
  1 multiplication (3 * 4)
  2 additions/subtractions (2 + 12, then 14 - 1)
So T(n) = k for every n, where k = 3, a constant independent of n.

Definition (Big-O): f(n) = O(g(n)) iff there exist constants c > 0 and n0 >= 0
such that f(n) <= c * g(n) for all n >= n0.

Choose g(n) = 1, c = k, n0 = 0:
  T(n) = k = k * 1 = c * g(n)  for all n >= 0.
The inequality holds for every n, so T(n) = O(1). QED.

Space complexity
-----------------
Let S(n) be the memory used beyond the input.
Only one extra variable (result) and a handful of transient intermediate
values (12, 14, 13) are held, none of whose size depends on n.
So S(n) = c' for a constant c', and by the same substitution (g(n)=1, c=c',
n0=0) we get S(n) = O(1). QED.

Why this matters: precedence and associativity are rules about ORDER, not
about work done, reordering 3 fixed operations never changes the O(1) cost
of evaluating a fixed-length expression.`,
  },
};
