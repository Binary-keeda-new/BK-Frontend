import type { TopicContent } from "@/features/visualizer/lib/content-types";

export const switchCaseContent: TopicContent = {
  fileName: {
    c: "switch.c",
    cpp: "switch.cpp",
    java: "Main.java",
    python: "switch.py",
  },

  code: {
    c: `#include <stdio.h>

int main() {
    int day = 3;
    switch (day) {
        case 1:
            printf("Monday\\n");
            break;
        case 2:
            printf("Tuesday\\n");
            break;
        case 3:
            printf("Wednesday\\n");
            break;
        default:
            printf("Unknown\\n");
    }
    return 0;
}`,
    cpp: `#include <iostream>
using namespace std;

int main() {
    int day = 3;
    switch (day) {
        case 1:
            cout << "Monday" << endl;
            break;
        case 2:
            cout << "Tuesday" << endl;
            break;
        case 3:
            cout << "Wednesday" << endl;
            break;
        default:
            cout << "Unknown" << endl;
    }
    return 0;
}`,
    java: `public class Main {
    public static void main(String[] args) {
        int day = 3;
        switch (day) {
            case 1:
                System.out.println("Monday");
                break;
            case 2:
                System.out.println("Tuesday");
                break;
            case 3:
                System.out.println("Wednesday");
                break;
            default:
                System.out.println("Unknown");
        }
    }
}`,
    python: `day = 3

match day:
    case 1:
        print("Monday")
    case 2:
        print("Tuesday")
    case 3:
        print("Wednesday")
    case _:
        print("Unknown")`,
  },

  pipeline: {
    c: [
      {
        stageLabel: "Write Source Code",
        detail: "switch.c is written using <stdio.h>, the C standard library header for input/output.",
        line: 1,
      },
      {
        stageLabel: "Enter main()",
        detail: "Execution begins inside main(), everything the program does happens between these braces.",
        line: 3,
      },
      {
        stageLabel: "Declare Variable",
        detail: "day is declared and initialized to 3.",
        line: 4,
      },
      {
        stageLabel: "Evaluate switch(day)",
        detail: "switch jumps straight to the case label matching day's value, it doesn't test case 1, then case 2, then case 3 in sequence like an if/else-if chain would. Since day is 3, control jumps directly to case 3.",
        line: 12,
      },
      {
        stageLabel: "Execute case 3",
        detail: "The body of case 3 runs: printf writes \"Wednesday\" to the output buffer.",
        line: 13,
        output: "Wednesday",
      },
      {
        stageLabel: "break exits switch",
        detail: "break stops execution from falling through into case 4/default, without it, the next case's statements would run too.",
        line: 14,
        output: "Wednesday",
      },
      {
        stageLabel: "Return 0 (Success)",
        detail: "return 0; hands control back to the OS, reporting a successful exit code.",
        line: 18,
        output: "Wednesday",
      },
      {
        stageLabel: "End of Program",
        detail: "The closing } marks the end of main(), there's no more code left to run.",
        line: 19,
        output: "Wednesday",
      },
    ],
    cpp: [
      {
        stageLabel: "Write Source Code",
        detail: "switch.cpp is written using <iostream>, which provides cout for console output.",
        line: 1,
      },
      {
        stageLabel: "Enter main()",
        detail: "Execution begins inside main(), everything the program does happens between these braces.",
        line: 4,
      },
      {
        stageLabel: "Declare Variable",
        detail: "day is declared and initialized to 3.",
        line: 5,
      },
      {
        stageLabel: "Evaluate switch(day)",
        detail: "switch jumps straight to the case label matching day's value, it doesn't test case 1, then case 2, then case 3 in sequence like an if/else-if chain would. Since day is 3, control jumps directly to case 3.",
        line: 13,
      },
      {
        stageLabel: "Execute case 3",
        detail: "The body of case 3 runs: cout streams \"Wednesday\" to standard output.",
        line: 14,
        output: "Wednesday",
      },
      {
        stageLabel: "break exits switch",
        detail: "break stops execution from falling through into case 4/default, without it, the next case's statements would run too.",
        line: 15,
        output: "Wednesday",
      },
      {
        stageLabel: "Return 0 (Success)",
        detail: "return 0; hands control back to the OS, reporting a successful exit code.",
        line: 19,
        output: "Wednesday",
      },
      {
        stageLabel: "End of Program",
        detail: "The closing } marks the end of main(), there's no more code left to run.",
        line: 20,
        output: "Wednesday",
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
        stageLabel: "Declare Variable",
        detail: "day is declared and initialized to 3.",
        line: 3,
      },
      {
        stageLabel: "Evaluate switch(day)",
        detail: "switch jumps straight to the case label matching day's value, it doesn't test case 1, then case 2, then case 3 in sequence like an if/else-if chain would. Since day is 3, control jumps directly to case 3.",
        line: 11,
      },
      {
        stageLabel: "Execute case 3",
        detail: "The body of case 3 runs: System.out.println writes \"Wednesday\" to standard output.",
        line: 12,
        output: "Wednesday",
      },
      {
        stageLabel: "break exits switch",
        detail: "break stops execution from falling through into case 4/default, without it, the next case's statements would run too.",
        line: 13,
        output: "Wednesday",
      },
      {
        stageLabel: "End of main()",
        detail: "The closing } here ends the main method, void methods like main() don't use a return statement to finish.",
        line: 17,
        output: "Wednesday",
      },
      {
        stageLabel: "End of Program",
        detail: "The final } closes the Main class itself, the whole file ends here.",
        line: 18,
        output: "Wednesday",
      },
    ],
    python: [
      {
        stageLabel: "Write Source Code",
        detail: "switch.py is written. There's no required main() function or build step to get started.",
        line: 1,
      },
      {
        stageLabel: "Declare Variable",
        detail: "day is assigned the value 3.",
        line: 1,
      },
      {
        stageLabel: "Evaluate match day:",
        detail: "match compares day against each case pattern in order and jumps to the first one that matches. Since day is 3, control jumps to case 3.",
        line: 8,
      },
      {
        stageLabel: "Execute case 3",
        detail: "The body of case 3 runs: print writes \"Wednesday\" to standard output.",
        line: 9,
        output: "Wednesday",
      },
      {
        stageLabel: "Match Complete",
        detail: "Unlike a C-style switch, Python's match never falls through into the next case, only one case body ever runs, so no break is needed.",
        line: 9,
        output: "Wednesday",
      },
    ],
  },

  quiz: {
    c: [
      {
        question: "Given day = 3, which case's body executes in the switch above?",
        options: ["case 1", "case 2", "case 3", "default"],
        answerIndex: 2,
        explanation: "switch jumps directly to the case label matching day's value, case 3 here.",
      },
      {
        question: "What happens if you forget `break` inside a C switch case?",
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
        question: "Which types can a C switch expression be?",
        options: [
          "Any type, including strings and floats",
          "Only integral types (int, char) or enums",
          "Only booleans",
          "Only pointers",
        ],
        answerIndex: 1,
        explanation: "C restricts switch to integral types and enums, you cannot switch on a float or a string directly.",
      },
      {
        question: "Compared to an if/else-if chain testing the same conditions, how does switch typically behave?",
        options: [
          "It tests every case sequentially just like if/else-if",
          "It jumps directly to the matching case label",
          "It always runs slower",
          "It can only have two branches",
        ],
        answerIndex: 1,
        explanation: "A switch on an integral value jumps straight to the matching label rather than evaluating each case as a separate sequential condition.",
      },
      {
        question: "Can multiple case labels share the same body in C?",
        options: [
          "No, each case must have its own body",
          "Yes, stack labels like `case 1: case 2: ... ;` to share one body",
          "Only with a special `or` keyword",
          "Only inside a default label",
        ],
        answerIndex: 1,
        explanation: "Stacking case labels with no statements between them (relying on fall-through) is a common idiom to share one body across multiple values.",
      },
    ],
    cpp: [
      {
        question: "Given day = 3, which case's body executes in the switch above?",
        options: ["case 1", "case 2", "case 3", "default"],
        answerIndex: 2,
        explanation: "switch jumps directly to the case label matching day's value, case 3 here.",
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
        question: "Where must a C++ switch's default label appear?",
        options: [
          "It must be the first label",
          "It must be the last label",
          "Anywhere, its position doesn't affect when it runs",
          "default isn't allowed in C++",
        ],
        answerIndex: 2,
        explanation: "default only runs when no case matches, regardless of where it's physically written in the switch body.",
      },
      {
        question: "What's a key difference between C++17's `switch` with an init-statement and classic switch?",
        options: [
          "It lets you declare and scope a variable right inside the switch header",
          "It removes the need for break entirely",
          "It allows switching on std::string",
          "It only works with enums",
        ],
        answerIndex: 0,
        explanation: "C++17 added `switch (init; condition)`, letting you scope a helper variable to the switch statement itself.",
      },
      {
        question: "How does switch generally compare to an equivalent if/else-if chain for performance?",
        options: [
          "Always identical, compilers never optimize switch differently",
          "Often faster for many cases, compilers can use a jump table instead of sequential comparisons",
          "Always slower",
          "Switch cannot be optimized at all",
        ],
        answerIndex: 1,
        explanation: "For dense integer cases, compilers frequently generate a jump table for switch, giving near-constant-time dispatch regardless of case count.",
      },
    ],
    java: [
      {
        question: "Given day = 3, which case's body executes in the switch above?",
        options: ["case 1", "case 2", "case 3", "default"],
        answerIndex: 2,
        explanation: "switch jumps directly to the case label matching day's value, case 3 here.",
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
        explanation: "Java's classic switch statement falls through just like C's does when break is omitted.",
      },
      {
        question: "What does a Java 14+ switch EXPRESSION (using `->` arrows) change about fall-through?",
        options: [
          "Nothing, it still falls through",
          "Each arm runs only its own case, no fall-through and no break needed",
          "It removes the default case requirement entirely in all cases",
          "It only works with String",
        ],
        answerIndex: 1,
        explanation: "The newer switch expression syntax (case X -> ...) does not fall through, eliminating a common source of bugs from the classic colon-based switch.",
      },
      {
        question: "Is `default` required in a Java switch statement?",
        options: [
          "Yes, always",
          "No, it's optional, but required for exhaustiveness in a switch EXPRESSION over a non-sealed type",
          "Only when using String",
          "Only when using int",
        ],
        answerIndex: 1,
        explanation: "default is optional in a classic switch statement, but a switch used as an expression generally must cover every possible case, often via default.",
      },
      {
        question: "Can a Java switch statement switch on a boxed Integer and risk a NullPointerException?",
        options: [
          "No, this is impossible",
          "Yes, switching on a null Integer/String throws a NullPointerException at runtime",
          "Only with int, never Integer",
          "Only in switch expressions, never switch statements",
        ],
        answerIndex: 1,
        explanation: "Unboxing a null Integer (or a null String reference) for the switch comparison throws NullPointerException at runtime, a classic Java switch gotcha.",
      },
    ],
    python: [
      {
        question: "Given day = 3, which case's body executes in the match statement above?",
        options: ["case 1", "case 2", "case 3", "case _"],
        answerIndex: 2,
        explanation: "match compares day against each pattern in order and runs the first one that matches, case 3 here.",
      },
      {
        question: "In which Python version was the match statement introduced?",
        options: ["Python 2.7", "Python 3.6", "Python 3.10", "It has always existed"],
        answerIndex: 2,
        explanation: "Structural pattern matching via match/case was introduced in Python 3.10, it does not exist in earlier versions.",
      },
      {
        question: "What does `case _:` mean in a Python match statement?",
        options: [
          "It assigns the matched value to a variable named _",
          "It's a wildcard pattern that matches anything, acting like a switch's default",
          "It's a syntax error",
          "It only matches the value 0",
        ],
        answerIndex: 1,
        explanation: "`_` is a wildcard pattern in match statements, not a variable assignment, it matches any value that reached it, just like `default` in a switch.",
      },
      {
        question: "Does Python's match statement fall through into the next case like a C switch can?",
        options: [
          "Yes, identically to C",
          "No, exactly one case body runs; there's no fall-through and no break needed",
          "Only if you add a special keyword",
          "Only for integer patterns",
        ],
        answerIndex: 1,
        explanation: "Unlike C/C++/Java's switch, Python's match never falls through, once a case matches, only its body runs.",
      },
      {
        question: "What can Python's match statement do that a traditional switch cannot?",
        options: [
          "Nothing, they're identical",
          "Destructure and pattern-match on the structure of objects, sequences, and more, not just simple value equality",
          "Only match strings",
          "Only match integers up to 255",
        ],
        answerIndex: 1,
        explanation: "match supports structural pattern matching, e.g. destructuring tuples, matching object attributes, and guards, well beyond a classic switch's simple equality checks.",
      },
      {
        question: "What happens if no case pattern matches and there is no `case _:` wildcard?",
        options: [
          "A SyntaxError is raised immediately",
          "The match statement simply does nothing and execution continues after it",
          "The first case always runs as a fallback",
          "The program crashes with a MatchError",
        ],
        answerIndex: 1,
        explanation: "If no pattern matches and there's no wildcard case, the match statement is a no-op, execution just continues with the next statement.",
      },
    ],
  },

  match: {
    c: [
      { id: "switch", term: "switch", definition: "Selects one of many code blocks by comparing a value against case labels" },
      { id: "case", term: "case", definition: "A label marking one branch inside a switch statement" },
      { id: "default", term: "default", definition: "Runs when no case label matches the switch value" },
      { id: "break", term: "break", definition: "Stops execution from falling through into the next case" },
      { id: "fallthrough", term: "fall-through", definition: "When execution continues into the next case because break was omitted" },
      { id: "integraltype", term: "integral type", definition: "The category of types (int, char, enum) a C switch expression must be" },
    ],
    cpp: [
      { id: "switch", term: "switch", definition: "Selects one of many code blocks by comparing a value against case labels" },
      { id: "case", term: "case", definition: "A label marking one branch inside a switch statement" },
      { id: "default", term: "default", definition: "Runs when no case label matches the switch value" },
      { id: "break", term: "break", definition: "Stops execution from falling through into the next case" },
      { id: "fallthrough", term: "fall-through", definition: "When execution continues into the next case because break was omitted" },
      { id: "jumptable", term: "jump table", definition: "An optimization compilers can generate for dense switch cases, giving near-constant-time dispatch" },
    ],
    java: [
      { id: "switch", term: "switch", definition: "Selects a branch by comparing a value against case labels (supports int, char, String, enum)" },
      { id: "case", term: "case", definition: "A label marking one branch inside a switch" },
      { id: "default", term: "default", definition: "Runs when no case label matches the switch value" },
      { id: "break", term: "break", definition: "Prevents fall-through into the next case's body" },
      { id: "arrowswitch", term: "switch expression (->)", definition: "Java 14+ syntax where each case runs only its own arm, with no fall-through" },
      { id: "fallthrough", term: "fall-through", definition: "When execution continues into the next case because break was omitted" },
    ],
    python: [
      { id: "match", term: "match", definition: "Python 3.10+ statement that compares a value against a series of case patterns" },
      { id: "case", term: "case", definition: "A pattern inside a match statement, can match more than simple equality" },
      { id: "wildcard", term: "case _", definition: "The wildcard pattern that matches anything, acting like a switch's default" },
      { id: "nofallthrough", term: "no fall-through", definition: "Python's match never continues into the next case, only one case body ever runs" },
      { id: "structural", term: "structural pattern matching", definition: "Matching based on an object's shape/structure, not just its value" },
      { id: "py310", term: "Python 3.10", definition: "The version that introduced the match statement" },
    ],
  },

  complexity: {
    time: "O(1)",
    space: "O(1)",
    explanation:
      "A switch (or match) statement examines a fixed, small number of case labels written in the source code, that count never grows no matter what value is being switched on. Jumping to the matching case is a constant-time operation (often literally a single jump-table lookup), so both the time and memory used don't depend on any input size n.",
    proof: `Let n denote input size. The number of case labels examined depends only on
how many cases are WRITTEN in the source code, never on a runtime value like
day, so the argument below holds for any n.

Time complexity
---------------
Let T(n) be the number of case comparisons (or the one jump-table lookup)
plus the one case body executed.
This program has exactly 4 labels (case 1, case 2, case 3, default). In the
worst case, every label is checked once (or, with a jump table, exactly one
lookup is performed regardless of which case matches):
  T(n) <= (number of case labels) = 4  for every n.
So T(n) = k for a constant k <= 4, independent of n.

Definition (Big-O): f(n) = O(g(n)) iff there exist constants c > 0, n0 >= 0
such that f(n) <= c * g(n) for all n >= n0.
Choose g(n) = 1, c = 4, n0 = 0:
  T(n) <= 4 = c * g(n)  for all n >= 0.
The inequality holds for every n, so T(n) = O(1). QED.

Space complexity
-----------------
Let S(n) be the extra memory used beyond the input.
Only one int variable (day) and one fixed stack frame are allocated; no data
structure whose size depends on n is ever created.
So S(n) = c' for a constant c', and by the same substitution (g(n)=1, c=c',
n0=0) we get S(n) = O(1). QED.

Why this matters: adding more case labels only adds a constant number of
extra comparisons (or, with a jump table, none at all), switch/match stays
O(1) no matter how many cases you write, the same way if/else-if chains do.`,
  },
};
