import type { TopicContent } from "@/features/visualizer/lib/content-types";
import { branchingCode, branchingCodeAll, buildBranchingTrace } from "@/features/visualizer/lib/branching-trace";

export const branchingContent: TopicContent = {
  fileName: {
    c: "branching.c",
    cpp: "branching.cpp",
    java: "Main.java",
    python: "branching.py",
  },

  code: branchingCode,

  pipeline: {
    c: buildBranchingTrace("c"),
    cpp: buildBranchingTrace("cpp"),
    java: buildBranchingTrace("java"),
    python: buildBranchingTrace("python"),
  },

  inputs: [
    { type: "number", key: "num", label: "num", defaultValue: 5, min: -50, max: 50 },
  ],
  rebuild: (lang, values) => {
    const num = Number(values.num ?? 5);
    return { code: branchingCodeAll(num)[lang], pipeline: buildBranchingTrace(lang, num) };
  },

  quiz: {
    c: [
      {
        question: "Given num = 5, which branch's body executes in the if / else if / else chain above?",
        options: ["The if branch", "The else if branch", "The else branch", "All three run"],
        answerIndex: 0,
        explanation: "Once num > 0 evaluates to true, the if body runs and the rest of the chain is skipped.",
      },
      {
        question: "In C, what happens if you forget `break` inside a switch case?",
        options: [
          "A compile error occurs",
          "The program terminates immediately",
          "Execution falls through into the next case's code",
          "Only the default case runs",
        ],
        answerIndex: 2,
        explanation: "Without break, C keeps executing statements in the following case labels until it hits a break or the switch ends, known as fall-through.",
      },
      {
        question: "Which keyword introduces an additional condition after the first `if` fails in C?",
        options: ["elif", "elseif", "else if", "otherwise"],
        answerIndex: 2,
        explanation: "C uses the two-word keyword sequence \"else if\", unlike Python's single-word elif.",
      },
      {
        question: "What does the `default` label do in a C switch statement?",
        options: [
          "Declares a default variable",
          "Runs when no case label matches the switch expression",
          "Must be the first label in the switch",
          "Is required by the compiler",
        ],
        answerIndex: 1,
        explanation: "default is optional and only runs when none of the case values match the switch expression.",
      },
      {
        question: "Can a C switch statement test a floating-point value like 3.14?",
        options: [
          "No, a switch expression must be an integer type (or something that converts to one), so floats and doubles aren't allowed",
          "Yes, always",
          "Only with a cast to int, which rounds it",
          "Only inside a loop",
        ],
        answerIndex: 0,
        explanation: "C's switch requires an integral expression (int, char, or enum); floating-point values must be compared with if/else chains instead.",
      },
    ],
    cpp: [
      {
        question: "Given num = 5, which branch's body executes in the if / else if / else chain above?",
        options: ["The if branch", "The else if branch", "The else branch", "All three run"],
        answerIndex: 0,
        explanation: "Once num > 0 evaluates to true, the if body runs and the rest of the chain is skipped.",
      },
      {
        question: "Can a C++ switch statement switch directly on a std::string?",
        options: [
          "Yes, always",
          "No, switch requires an integral or enum type",
          "Only in C++20",
          "Only if the string has one character",
        ],
        answerIndex: 1,
        explanation: "C++ switch expressions must be an integral type, enum, or something convertible to one, std::string isn't allowed directly, unlike Java's switch.",
      },
      {
        question: "What happens if a case in a C++ switch has no break at its end?",
        options: [
          "A compile error occurs",
          "Execution falls through into the next case",
          "The switch exits immediately",
          "The case is silently ignored",
        ],
        answerIndex: 1,
        explanation: "C++ inherits C's fall-through behavior: without break, execution continues into the next case.",
      },
      {
        question: "Which operator compares two values for equality inside an if condition in C++?",
        options: ["=", "==", ":=", "eq"],
        answerIndex: 1,
        explanation: "== is the equality comparison operator; = is assignment.",
      },
      {
        question: "Since C++17, which statement lets an if condition also declare and initialize a variable scoped to that if?",
        options: [
          "if (int x = compute(); x > 0) { ... }, the init-statement form",
          "C++ has never supported this",
          "for (int x = compute(); x > 0;) { ... }",
          "while (int x = compute()) { ... }",
        ],
        answerIndex: 0,
        explanation: "C++17 added init-statement if (and switch), letting you declare a variable right in the condition, scoped only to that statement and its branches.",
      },
    ],
    java: [
      {
        question: "Given num = 5, which branch's body executes in the if / else if / else chain above?",
        options: ["The if branch", "The else if branch", "The else branch", "All three run"],
        answerIndex: 0,
        explanation: "Once num > 0 evaluates to true, the if body runs and the rest of the chain is skipped.",
      },
      {
        question: "Which types can a Java switch statement switch on that a plain C switch cannot?",
        options: ["Only int", "int, char, String, and enum", "Only enum", "Only boolean"],
        answerIndex: 1,
        explanation: "Java extends switch to also support String and enum values, in addition to the integral types C allows.",
      },
      {
        question: "What happens without `break` at the end of a Java switch case?",
        options: [
          "A compile error occurs",
          "Execution falls through into the next case",
          "The case is skipped",
          "The default case runs instead",
        ],
        answerIndex: 1,
        explanation: "Java's classic switch falls through just like C's does when break is omitted.",
      },
      {
        question: "In a Java if / else-if chain, how many branch bodies can run for one evaluation?",
        options: [
          "All branches whose condition is true",
          "Exactly one, the first branch whose condition is true",
          "Zero, always",
          "Exactly two",
        ],
        answerIndex: 1,
        explanation: "As soon as one condition is true, its body runs and the rest of the chain is skipped.",
      },
      {
        question: "Since Java 14, what new syntax lets a switch expression directly return a value?",
        options: [
          "Arrow-labeled switch expressions, e.g. `int x = switch (day) { case MON -> 1; default -> 0; };`",
          "Java switch has never been able to return a value",
          "Only through a separate return statement in every case",
          "Only with a ternary operator, never switch",
        ],
        answerIndex: 0,
        explanation: "Modern Java switch expressions use -> arrows (no fall-through) and can be assigned directly to a variable or returned.",
      },
    ],
    python: [
      {
        question: "Given num = 5, which branch's body executes in the if / elif / else chain above?",
        options: ["The if branch", "The elif branch", "The else branch", "All three run"],
        answerIndex: 0,
        explanation: "Once num > 0 evaluates to True, the if block runs and the rest of the chain is skipped.",
      },
      {
        question: "Which keyword does Python use instead of \"else if\"?",
        options: ["elseif", "elif", "else-if", "elsif"],
        answerIndex: 1,
        explanation: "Python's elif is a single contracted keyword, unlike C/C++/Java's two-word \"else if\".",
      },
      {
        question: "Does Python's if / elif / else chain need `break` statements like a C switch does?",
        options: [
          "Yes, after every block",
          "No, only one branch body runs and control falls out automatically",
          "Only if elif is used",
          "Only inside loops",
        ],
        answerIndex: 1,
        explanation: "Unlike a C-style switch's fall-through, an if/elif/else chain never falls into the next branch, break isn't needed or valid there.",
      },
      {
        question: "Which Python feature (3.10+) most closely resembles other languages' switch statement?",
        options: ["The switch keyword", "The match statement", "A bare case keyword", "The ternary operator"],
        answerIndex: 1,
        explanation: "Python 3.10 introduced structural pattern matching via the match statement, Python's equivalent of a switch.",
      },
      {
        question: "What does Python's conditional expression `x if cond else y` do?",
        options: [
          "Evaluates to x when cond is true, otherwise to y, a compact alternative to a full if/else for simple value selection",
          "It's a syntax error in Python",
          "It always evaluates both x and y first",
          "It only works inside a print() call",
        ],
        answerIndex: 0,
        explanation: "This is Python's ternary-style conditional expression, equivalent to C's `cond ? x : y`, used for choosing between two values rather than running statements.",
      },
    ],
  },

  match: {
    c: [
      { id: "if", term: "if", definition: "Executes its body only when the condition in parentheses is true" },
      { id: "elseif", term: "else if", definition: "Checked only when all earlier conditions in the chain were false" },
      { id: "switch", term: "switch", definition: "Selects one of many code blocks by comparing a value against case labels" },
      { id: "case", term: "case", definition: "A label marking one branch inside a switch statement" },
      { id: "break", term: "break", definition: "Stops execution from falling through into the next case" },
    ],
    cpp: [
      { id: "if", term: "if", definition: "Executes its body only when the condition in parentheses is true" },
      { id: "elseif", term: "else if", definition: "Checked only when all earlier conditions in the chain were false" },
      { id: "switch", term: "switch", definition: "Selects one of many code blocks by comparing a value against case labels" },
      { id: "case", term: "case", definition: "A label marking one branch inside a switch statement" },
      { id: "break", term: "break", definition: "Stops execution from falling through into the next case" },
    ],
    java: [
      { id: "if", term: "if", definition: "Executes its body only when the boolean condition is true" },
      { id: "elseif", term: "else if", definition: "Checked only if all earlier conditions evaluated to false" },
      { id: "switch", term: "switch", definition: "Selects a branch by comparing a value against case labels (supports int, char, String, enum)" },
      { id: "default", term: "default", definition: "Runs when no case label matches the switch value" },
      { id: "break", term: "break", definition: "Prevents fall-through into the next case's body" },
    ],
    python: [
      { id: "if", term: "if", definition: "Executes its block only when the condition is true" },
      { id: "elif", term: "elif", definition: "Python's contracted keyword for an additional condition, short for \"else if\"" },
      { id: "else", term: "else", definition: "Runs when none of the preceding conditions were true" },
      { id: "indentation", term: "indentation", definition: "Defines which statements belong to each branch, instead of braces" },
      { id: "matchstmt", term: "match statement", definition: "Python 3.10+ feature offering pattern matching similar to a switch" },
    ],
  },

  complexity: {
    time: "O(1)",
    space: "O(1)",
    explanation:
      "Branching evaluates a fixed, small number of conditions, at most the number of branches written in the source code, and that count never grows no matter what value num holds. Checking a condition and jumping to the matching branch is a constant-time operation, so both the time and memory used don't depend on any input size n.",
    proof: `Let n denote input size. The branches examined depend only on how many
if / else-if / else arms are WRITTEN in the source code, never on a runtime
value like num, so the argument below holds for any n.

Time complexity
---------------
Let T(n) be the number of condition checks plus the one branch body executed.
This program has exactly 3 branches (if / else if / else). In the worst case,
every condition before the taken branch is evaluated once:
  T(n) <= (number of branches) = 3  for every n.
So T(n) = k for a constant k <= 3, independent of n.

Definition (Big-O): f(n) = O(g(n)) iff there exist constants c > 0, n0 >= 0
such that f(n) <= c * g(n) for all n >= n0.
Choose g(n) = 1, c = 3, n0 = 0:
  T(n) <= 3 = c * g(n)  for all n >= 0.
The inequality holds for every n, so T(n) = O(1). QED.

Space complexity
-----------------
Let S(n) be the extra memory used beyond the input.
Only one int variable (num) and one fixed stack frame are allocated; no data
structure whose size depends on n is ever created.
So S(n) = c' for a constant c', and by the same substitution (g(n)=1, c=c',
n0=0) we get S(n) = O(1). QED.

Why this matters: chaining more else-if branches only adds a constant number
of extra comparisons, branching stays O(1) no matter how many conditions you
write, which is fundamentally different from looping over n items.`,
  },
};
