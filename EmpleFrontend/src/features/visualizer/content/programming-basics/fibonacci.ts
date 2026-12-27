import type { TopicContent } from "@/features/visualizer/lib/content-types";
import { buildFibonacciPipeline } from "@/features/visualizer/lib/fibonacci-trace";

export const fibonacciContent: TopicContent = {
  fileName: {
    c: "fibonacci.c",
    cpp: "fibonacci.cpp",
    java: "Main.java",
    python: "fibonacci.py",
  },

  code: {
    c: `#include <stdio.h>

int fib(int n) {
    if (n <= 1) {
        return n;
    }
    return fib(n - 1) + fib(n - 2);
}

int main() {
    for (int i = 0; i < 5; i++) {
        printf("%d\\n", fib(i));
    }
    return 0;
}`,
    cpp: `#include <iostream>
using namespace std;

int fib(int n) {
    if (n <= 1) {
        return n;
    }
    return fib(n - 1) + fib(n - 2);
}

int main() {
    for (int i = 0; i < 5; i++) {
        cout << fib(i) << endl;
    }
    return 0;
}`,
    java: `public class Main {
    static int fib(int n) {
        if (n <= 1) {
            return n;
        }
        return fib(n - 1) + fib(n - 2);
    }

    public static void main(String[] args) {
        for (int i = 0; i < 5; i++) {
            System.out.println(fib(i));
        }
    }
}`,
    python: `def fib(n):
    if n <= 1:
        return n
    return fib(n - 1) + fib(n - 2)

for i in range(5):
    print(fib(i))`,
  },

  pipeline: {
    c: buildFibonacciPipeline("c"),
    cpp: buildFibonacciPipeline("cpp"),
    java: buildFibonacciPipeline("java"),
    python: buildFibonacciPipeline("python"),
  },

  quiz: {
    c: [
      {
        question: "What is the recurrence relation that defines the Fibonacci sequence?",
        options: [
          "F(n) = F(n-1) + F(n-2), with F(0) = 0, F(1) = 1",
          "F(n) = F(n-1) * F(n-2)",
          "F(n) = n * F(n-1)",
          "F(n) = F(n-1) - F(n-2)",
        ],
        answerIndex: 0,
        explanation: "Each Fibonacci number is the sum of the two preceding ones, starting from the base cases F(0) = 0 and F(1) = 1.",
      },
      {
        question: "Why is the recursive fib() shown here exponential in time?",
        options: [
          "It allocates too much heap memory",
          "It recomputes the same subproblems many times, fib(1) gets recomputed separately inside fib(2) and again inside fib(3)",
          "C doesn't support recursion well",
          "It uses floating point numbers internally",
        ],
        answerIndex: 1,
        explanation: "Without caching, the call tree branches into two recursive calls at every level, recomputing identical subproblems exponentially many times, roughly O(2^n) calls.",
      },
      {
        question: "What does memoization (or dynamic programming) do to fix this?",
        options: [
          "It stores each fib(k) result the first time it's computed so later calls are an instant lookup, bringing time down to O(n)",
          "It converts the code to C++ automatically",
          "It removes the base cases",
          "It makes the recursion infinite",
        ],
        answerIndex: 0,
        explanation: "Caching each fib(k) the first time it's computed means every later call with the same argument is an O(1) lookup, collapsing the exponential tree into O(n) work.",
      },
      {
        question: "What determines the maximum recursion depth before a C program crashes with a stack overflow?",
        options: [
          "The size of the call stack (a fixed amount of memory set by the OS/compiler)",
          "The value of n is always capped at exactly 1000",
          "C has no limit on recursion depth",
          "The amount of free heap memory",
        ],
        answerIndex: 0,
        explanation: "Every recursive call pushes a new stack frame onto a fixed-size call stack; recursing too deeply exhausts it and crashes the program.",
      },
      {
        question: "Why does fib(1) get computed independently inside both fib(2) and fib(3) in the recursion tree?",
        options: [
          "Because the naive recursive version has no memory of previously computed results, every call starts from scratch",
          "Because fib(1) is a special case that must always be recomputed",
          "Because C recomputes all function results by design",
          "It doesn't actually get recomputed, this is a common misconception",
        ],
        answerIndex: 0,
        explanation: "Without caching, each recursive call tree branches independently, so overlapping subproblems like fib(1) are solved again every time they're needed.",
      },
    ],
    cpp: [
      {
        question: "What is the recurrence relation that defines the Fibonacci sequence?",
        options: [
          "F(n) = F(n-1) + F(n-2), with F(0) = 0, F(1) = 1",
          "F(n) = F(n-1) * F(n-2)",
          "F(n) = n * F(n-1)",
          "F(n) = F(n-1) - F(n-2)",
        ],
        answerIndex: 0,
        explanation: "Each Fibonacci number is the sum of the two preceding ones, starting from the base cases F(0) = 0 and F(1) = 1.",
      },
      {
        question: "Why is the recursive fib() shown here exponential in time?",
        options: [
          "It allocates too much heap memory",
          "It recomputes the same subproblems many times, fib(1) gets recomputed separately inside fib(2) and again inside fib(3)",
          "C++ doesn't support recursion well",
          "It uses floating point numbers internally",
        ],
        answerIndex: 1,
        explanation: "Without caching, the call tree branches into two recursive calls at every level, recomputing identical subproblems exponentially many times, roughly O(2^n) calls.",
      },
      {
        question: "What does memoization (or dynamic programming) do to fix this?",
        options: [
          "It stores each fib(k) result the first time it's computed so later calls are an instant lookup, bringing time down to O(n)",
          "It converts the code to plain C automatically",
          "It removes the base cases",
          "It makes the recursion infinite",
        ],
        answerIndex: 0,
        explanation: "Caching each fib(k) the first time it's computed means every later call with the same argument is an O(1) lookup, collapsing the exponential tree into O(n) work.",
      },
      {
        question: "What determines the maximum recursion depth before a C++ program crashes with a stack overflow?",
        options: [
          "The size of the call stack (a fixed amount of memory set by the OS/compiler)",
          "The value of n is always capped at exactly 1000",
          "C++ has no limit on recursion depth",
          "The amount of free heap memory",
        ],
        answerIndex: 0,
        explanation: "Every recursive call pushes a new stack frame onto a fixed-size call stack; recursing too deeply exhausts it and crashes the program.",
      },
      {
        question: "Why does fib(1) get computed independently inside both fib(2) and fib(3) in the recursion tree?",
        options: [
          "Because the naive recursive version has no memory of previously computed results, every call starts from scratch",
          "Because fib(1) is a special case that must always be recomputed",
          "Because C++ recomputes all function results by design",
          "It doesn't actually get recomputed, this is a common misconception",
        ],
        answerIndex: 0,
        explanation: "Without caching, each recursive call tree branches independently, so overlapping subproblems like fib(1) are solved again every time they're needed.",
      },
    ],
    java: [
      {
        question: "What is the recurrence relation that defines the Fibonacci sequence?",
        options: [
          "F(n) = F(n-1) + F(n-2), with F(0) = 0, F(1) = 1",
          "F(n) = F(n-1) * F(n-2)",
          "F(n) = n * F(n-1)",
          "F(n) = F(n-1) - F(n-2)",
        ],
        answerIndex: 0,
        explanation: "Each Fibonacci number is the sum of the two preceding ones, starting from the base cases F(0) = 0 and F(1) = 1.",
      },
      {
        question: "Why is the recursive fib() shown here exponential in time?",
        options: [
          "It allocates too much heap memory",
          "It recomputes the same subproblems many times, fib(1) gets recomputed separately inside fib(2) and again inside fib(3)",
          "Java doesn't support recursion well",
          "It uses floating point numbers internally",
        ],
        answerIndex: 1,
        explanation: "Without caching, the call tree branches into two recursive calls at every level, recomputing identical subproblems exponentially many times, roughly O(2^n) calls.",
      },
      {
        question: "What does memoization (or dynamic programming) do to fix this?",
        options: [
          "It stores each fib(k) result (e.g. in a HashMap or array) the first time it's computed so later calls are an instant lookup, bringing time down to O(n)",
          "It converts the method to static automatically",
          "It removes the base cases",
          "It makes the recursion infinite",
        ],
        answerIndex: 0,
        explanation: "Caching each fib(k) the first time it's computed means every later call with the same argument is an O(1) lookup, collapsing the exponential tree into O(n) work.",
      },
      {
        question: "What happens if a recursive Java method recurses too deeply without a base case being reached in time?",
        options: [
          "It throws a java.lang.StackOverflowError",
          "It silently returns 0",
          "The JVM automatically rewrites it as a loop",
          "It pauses and waits for more memory to become available",
        ],
        answerIndex: 0,
        explanation: "Java's call stack has a fixed size; exceeding it throws an unchecked StackOverflowError rather than crashing the whole JVM process.",
      },
    ],
    python: [
      {
        question: "What is the recurrence relation that defines the Fibonacci sequence?",
        options: [
          "F(n) = F(n-1) + F(n-2), with F(0) = 0, F(1) = 1",
          "F(n) = F(n-1) * F(n-2)",
          "F(n) = n * F(n-1)",
          "F(n) = F(n-1) - F(n-2)",
        ],
        answerIndex: 0,
        explanation: "Each Fibonacci number is the sum of the two preceding ones, starting from the base cases F(0) = 0 and F(1) = 1.",
      },
      {
        question: "Why is the recursive fib() shown here exponential in time?",
        options: [
          "It allocates too much heap memory",
          "It recomputes the same subproblems many times, fib(1) gets recomputed separately inside fib(2) and again inside fib(3)",
          "Python doesn't support recursion well",
          "It uses floating point numbers internally",
        ],
        answerIndex: 1,
        explanation: "Without caching, the call tree branches into two recursive calls at every level, recomputing identical subproblems exponentially many times, roughly O(2^n) calls.",
      },
      {
        question: "What does memoization (or dynamic programming) do to fix this?",
        options: [
          "It stores each fib(k) result (e.g. with functools.lru_cache or a dict) the first time it's computed so later calls are an instant lookup, bringing time down to O(n)",
          "It converts the function to a generator automatically",
          "It removes the base cases",
          "It makes the recursion infinite",
        ],
        answerIndex: 0,
        explanation: "Caching each fib(k) the first time it's computed means every later call with the same argument is an O(1) lookup, collapsing the exponential tree into O(n) work.",
      },
      {
        question: "Why does Python enforce a default recursion limit (sys.getrecursionlimit(), usually 1000), unlike C++ where the limit is just whatever the OS stack size allows?",
        options: [
          "CPython itself is implemented in C and recurses internally for each Python-level call, so the limit protects the underlying C stack from overflowing; it can be raised with sys.setrecursionlimit()",
          "Python doesn't actually support recursion at all",
          "It's a limit only on class methods, not plain functions",
          "It only matters when using loops, not recursion",
        ],
        answerIndex: 0,
        explanation: "Because the CPython interpreter is itself a C program that recurses for every nested Python call, an unchecked limit could crash the interpreter's own C-level stack.",
      },
    ],
  },

  match: {
    c: [
      { id: "recurrence", term: "Recurrence relation", definition: "An equation that defines each term of a sequence using previous terms, e.g. F(n) = F(n-1) + F(n-2)" },
      { id: "basecase", term: "Base case", definition: "The condition that stops recursion from going deeper, e.g. if (n <= 1) return n;" },
      { id: "memo", term: "Memoization", definition: "Caching the result of each subproblem so it's never recomputed" },
      { id: "callstack", term: "Call stack", definition: "The stack of in-progress function calls; each recursive call adds one more frame until a base case returns" },
      { id: "exptime", term: "Exponential time", definition: "The naive recursive fib()'s growth rate, roughly doubling the work for every +1 added to n" },
      { id: "printf", term: 'printf("%d\\n", fib(i));', definition: "Calls fib(i), then prints its integer result followed by a newline" },
    ],
    cpp: [
      { id: "recurrence", term: "Recurrence relation", definition: "An equation that defines each term of a sequence using previous terms, e.g. F(n) = F(n-1) + F(n-2)" },
      { id: "basecase", term: "Base case", definition: "The condition that stops recursion from going deeper, e.g. if (n <= 1) return n;" },
      { id: "memo", term: "Memoization", definition: "Caching the result of each subproblem so it's never recomputed" },
      { id: "callstack", term: "Call stack", definition: "The stack of in-progress function calls; each recursive call adds one more frame until a base case returns" },
      { id: "exptime", term: "Exponential time", definition: "The naive recursive fib()'s growth rate, roughly doubling the work for every +1 added to n" },
      { id: "coutop", term: "cout << fib(i) << endl;", definition: "Calls fib(i), then streams its integer result to the console, followed by a newline" },
    ],
    java: [
      { id: "recurrence", term: "Recurrence relation", definition: "An equation that defines each term of a sequence using previous terms, e.g. F(n) = F(n-1) + F(n-2)" },
      { id: "basecase", term: "Base case", definition: "The condition that stops recursion from going deeper, e.g. if (n <= 1) return n;" },
      { id: "memo", term: "Memoization", definition: "Caching the result of each subproblem so it's never recomputed" },
      { id: "callstack", term: "Call stack", definition: "The stack of in-progress method calls; each recursive call adds one more frame until a base case returns" },
      { id: "exptime", term: "Exponential time", definition: "The naive recursive fib()'s growth rate, roughly doubling the work for every +1 added to n" },
      { id: "static", term: "static (on fib)", definition: "Lets main() call fib() directly, without needing an instance of Main" },
    ],
    python: [
      { id: "recurrence", term: "Recurrence relation", definition: "An equation that defines each term of a sequence using previous terms, e.g. F(n) = F(n-1) + F(n-2)" },
      { id: "basecase", term: "Base case", definition: "The condition that stops recursion from going deeper, e.g. if n <= 1: return n" },
      { id: "memo", term: "Memoization", definition: "Caching the result of each subproblem so it's never recomputed" },
      { id: "callstack", term: "Call stack", definition: "The stack of in-progress function calls; each recursive call adds one more frame until a base case returns" },
      { id: "exptime", term: "Exponential time", definition: "The naive recursive fib()'s growth rate, roughly doubling the work for every +1 added to n" },
      { id: "reclimit", term: "sys.setrecursionlimit()", definition: "Raises Python's default cap (usually 1000) on recursion depth" },
    ],
  },

  complexity: {
    time: "O(2^n)",
    space: "O(n)",
    explanation:
      "The recursive fib() shown here has no cache: every call to fib(n) for n >= 2 makes two further calls, fib(n-1) and fib(n-2), and those two calls share overlapping subproblems that each get solved again from scratch (fib(1), for instance, is recomputed independently every time it's needed). Because the call tree branches in two at every level, the total number of calls roughly doubles each time n grows by one, giving exponential time: O(2^n). Space is much better than time here, though, at any single moment, only the chain of calls currently \"in progress\" exists on the stack, and the deepest that chain ever gets is proportional to n (fib(n) -> fib(n-1) -> ... -> fib(0)), so the call stack uses O(n) space even though it does O(2^n) work overall. Memoization (caching each fib(k) the first time it's computed) brings the time back down to O(n) while keeping the same O(n) recursion depth.",
    proof: `Let n be the argument to fib(n).

Time complexity
---------------
Let T(n) be the number of calls made while evaluating fib(n) (including the
initial call itself). From the code:
  - If n <= 1 (base case): fib makes exactly 1 call (itself), so T(0) = T(1) = 1.
  - Otherwise: fib(n) makes 1 call for itself, plus everything fib(n-1) and
    fib(n-2) each make:
        T(n) = T(n-1) + T(n-2) + 1   for n >= 2

Drop the "+1" (it only helps the bound) and compare to the plain Fibonacci
recurrence F(n) = F(n-1) + F(n-2). By induction, T(n) >= F(n) for all n, and
it is a standard fact that F(n) grows like phi^n where phi = (1+sqrt(5))/2 is
the golden ratio (phi ~= 1.618). More simply: since every call for n >= 2
spawns two further calls, and this branching continues for roughly n/2 levels
before hitting base cases on even the "lazy" branch, we get
  T(n) >= 2^(n/2)
which is enough to establish T(n) = Omega(2^(n/2)), i.e. T(n) grows at least
exponentially in n. Combined with the matching upper bound T(n) <= 2^(n+1)
(every one of the at-most-2^(n+1) nodes in a binary tree of depth n+1 does
O(1) work), this gives T(n) = Theta-exponential, commonly stated as O(2^n).
QED (informal, standard for this recurrence).

Space complexity
-----------------
Let S(n) be the maximum number of stack frames alive at once.
Although T(n) calls happen in TOTAL, they do not all exist simultaneously,
a call only stays on the stack while it is waiting for its own recursive
calls to return. The deepest such chain follows one branch all the way down:
  fib(n) -> fib(n-1) -> fib(n-2) -> ... -> fib(1) or fib(0)
which is exactly n calls deep. So S(n) = n = O(n). QED.

Why this matters: this is the textbook example of a correct but naive
recursive algorithm, exponential time despite needing only linear space.
Memoizing fib(k) the first time each value is computed turns T(n) into O(n)
(each of the n distinct subproblems is now solved exactly once), while the
recursion depth, and so the space bound, stays O(n).`,
  },
};
