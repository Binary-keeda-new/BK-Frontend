import type { TopicContent } from "@/features/visualizer/lib/content-types";

export const runtimeErrorsContent: TopicContent = {
  fileName: {
    c: "divide.c",
    cpp: "divide.cpp",
    java: "Main.java",
    python: "divide.py",
  },

  code: {
    c: `#include <stdio.h>

int main() {
    int a = 10;
    int b = 0;
    printf("Result: %d\\n", a / b);
    return 0;
}`,
    cpp: `#include <iostream>
using namespace std;

int main() {
    int a = 10;
    int b = 0;
    cout << "Result: " << (a / b) << endl;
    return 0;
}`,
    java: `public class Main {
    public static void main(String[] args) {
        int a = 10;
        int b = 0;
        System.out.println("Result: " + (a / b));
    }
}`,
    python: `a = 10
b = 0
print("Result:", a / b)`,
  },

  pipeline: {
    c: [
      {
        stageLabel: "Write Source Code",
        detail: "divide.c is written, syntactically and type-correct, so nothing here will be rejected while compiling.",
        line: 1,
      },
      {
        stageLabel: "Compile",
        detail: "gcc compiles divide.c successfully, the syntax and types all check out, so compilation passes with no errors.",
        line: 3,
      },
      {
        stageLabel: "Load & Execute",
        detail: "The executable runs. a is set to 10 and b is set to 0, both perfectly legal assignments.",
        line: 5,
      },
      {
        stageLabel: "Runtime Error",
        detail:
          "a / b executes with b = 0. Integer division by zero is undefined behavior in C, the compiler couldn't have known b would be 0, so this crash only appears the moment that exact line runs. That's what makes it a runtime error.",
        line: 6,
        output: "Floating point exception (core dumped)",
      },
    ],
    cpp: [
      {
        stageLabel: "Write Source Code",
        detail: "divide.cpp is written, syntactically and type-correct, so nothing here will be rejected while compiling.",
        line: 1,
      },
      {
        stageLabel: "Compile",
        detail:
          "g++ compiles divide.cpp successfully, the syntax and types all check out, so compilation passes with no errors.",
        line: 4,
      },
      {
        stageLabel: "Load & Execute",
        detail: "The executable runs. a is set to 10 and b is set to 0, both perfectly legal assignments.",
        line: 6,
      },
      {
        stageLabel: "Runtime Error",
        detail:
          "a / b executes with b = 0. Integer division by zero is undefined behavior in C++, the compiler couldn't have known b would be 0, so this crash only appears the moment that exact line runs. That's what makes it a runtime error.",
        line: 7,
        output: "Floating point exception (core dumped)",
      },
    ],
    java: [
      {
        stageLabel: "Write Source Code",
        detail: "Main.java is written, syntactically and type-correct, so nothing here will be rejected while compiling.",
        line: 1,
      },
      {
        stageLabel: "Compile",
        detail:
          "javac compiles Main.java successfully into Main.class, the syntax and types all check out, so compilation passes with no errors.",
        line: 2,
      },
      {
        stageLabel: "Load & Execute",
        detail:
          "The JVM runs main(). a is set to 10 and b is set to 0, both perfectly legal assignments.",
        line: 4,
      },
      {
        stageLabel: "Runtime Error",
        detail:
          "a / b executes with b = 0. Java detects this at the moment of division and throws an uncaught ArithmeticException, the compiler couldn't have known b would be 0, so this only surfaces at runtime, not compile time.",
        line: 5,
        output: 'Exception in thread "main" java.lang.ArithmeticException: / by zero\n\tat Main.main(Main.java:5)',
      },
    ],
    python: [
      {
        stageLabel: "Write Source Code",
        detail: "divide.py is written, the interpreter will parse it without any issue.",
        line: 1,
      },
      {
        stageLabel: "Parse",
        detail:
          "The interpreter parses divide.py without issue, division by zero isn't something Python can detect just by reading the source; it depends on the value b holds when the line actually executes.",
        line: 1,
      },
      {
        stageLabel: "Load & Execute",
        detail: "The script runs top to bottom. a is set to 10 and b is set to 0, both perfectly legal assignments.",
        line: 2,
      },
      {
        stageLabel: "Runtime Error",
        detail:
          "a / b executes with b = 0. Python raises an uncaught ZeroDivisionError and prints a traceback, this only happens because of the specific values at this specific moment, which is exactly what makes it a runtime error instead of a compile-time one.",
        line: 3,
        output:
          'Traceback (most recent call last):\n  File "divide.py", line 3, in <module>\n    print("Result:", a / b)\nZeroDivisionError: division by zero',
      },
    ],
  },

  quiz: {
    c: [
      {
        question: "What typically happens when a C program divides an int by zero?",
        options: [
          "It prints 'Infinity'",
          "It silently returns 0",
          "Undefined behavior, often a crash like a floating point exception",
          "The compiler refuses to build the program",
        ],
        answerIndex: 2,
        explanation:
          "Integer division by zero is undefined behavior in C; in practice this usually crashes the program with a signal such as SIGFPE.",
      },
      {
        question: "What happens when a C program recurses infinitely with no base case?",
        options: [
          "gcc refuses to compile it",
          "It is silently optimized away",
          "Runtime error, the call stack grows with every call until it overflows and crashes",
          "It loops forever using zero extra memory",
        ],
        answerIndex: 2,
        explanation:
          "Each call pushes a new stack frame. Without a base case, this keeps growing until the stack's memory limit is exceeded, a crash that can only happen while the program is executing.",
      },
      {
        question: "Accessing arr[10] on an array declared with only 5 elements in C is:",
        options: [
          "A compile-time error, gcc checks all array accesses against the declared size",
          "A runtime error, undefined behavior, since C performs no bounds checking",
          "Automatically clamped to arr[4]",
          "Impossible; C refuses to compile such an access",
        ],
        answerIndex: 1,
        explanation:
          "C never checks array bounds. Reading past the end of an array is undefined behavior that can only be observed, as garbage data or a crash, once that line actually executes.",
      },
      {
        question: "What typically happens when a signed int in C overflows (e.g. INT_MAX + 1)?",
        options: [
          "gcc throws a compile-time error",
          "It raises a catchable exception",
          "Undefined behavior, in practice it commonly wraps around silently, with no error at either compile or run time",
          "It's automatically promoted to a larger type, like in Python",
        ],
        answerIndex: 2,
        explanation:
          "Signed integer overflow is undefined behavior in C. Unlike Python's arbitrary-precision integers, C typically just wraps the bits with no diagnostic at all.",
      },
      {
        question: "What causes a segmentation fault when dereferencing a pointer in C?",
        options: [
          "The pointer's value is syntactically invalid, so gcc rejects it",
          "The pointer refers to memory the process doesn't own or hasn't been mapped, and the OS kills the process the moment it's accessed",
          "gcc inserts a runtime bounds check that fails",
          "It's actually caught by the linter before the program runs",
        ],
        answerIndex: 1,
        explanation:
          "A segfault is the operating system's memory-protection mechanism stopping an invalid memory access, something that can only be detected the instant the bad address is actually touched.",
      },
      {
        question: "Repeatedly calling malloc() without ever calling free() for memory no longer needed causes:",
        options: [
          "A compile-time warning only",
          "A runtime memory leak, the process's memory usage grows until an allocation eventually fails",
          "Automatic garbage collection cleans it up, like Java",
          "gcc rejects programs that don't call free()",
        ],
        answerIndex: 1,
        explanation:
          "C has no automatic memory management. Leaked memory accumulates silently until, in the worst case, malloc() itself starts failing, a problem that only exists while the program runs.",
      },
      {
        question: "Reading the value of a declared-but-uninitialized local variable in C gives you:",
        options: [
          "Always 0",
          "A compile-time error",
          "Whatever garbage bits happen to already be in that stack memory, undefined behavior observed only at runtime",
          "A guaranteed random number seeded by the OS",
        ],
        answerIndex: 2,
        explanation:
          "C doesn't zero-initialize local variables for you. The value you read depends entirely on what was previously stored in that memory, knowable only once the program actually runs.",
      },
      {
        question: "Copying a 20-character string into a 10-byte buffer with strcpy() causes:",
        options: [
          "A runtime bounds-check exception, like Java",
          "A compile-time size-mismatch error",
          "A buffer overflow, undefined behavior that can corrupt adjacent memory, discovered only once the program actually runs with that input",
          "Automatic buffer resizing",
        ],
        answerIndex: 2,
        explanation:
          "strcpy() performs no bounds checking. Whether the overflow actually happens, and what it corrupts, depends entirely on the runtime input, not anything visible at compile time.",
      },
      {
        question:
          "Why can't the compiler catch a division-by-zero bug like `int r = a / b;` ahead of time if b comes from user input?",
        options: [
          "The compiler never checks division expressions at all",
          "The actual value of b is only known once the program runs with specific input, the compiler only sees the expression, not every possible runtime value",
          "C has no division operator",
          "It actually is caught at compile time with -Wall",
        ],
        answerIndex: 1,
        explanation:
          "Static analysis can see the shape of the code, but not the specific data that will flow through it at runtime, that's exactly the boundary between compile-time and runtime errors.",
      },
      {
        question: "Which best describes a runtime error, in contrast to a compile-time error?",
        options: [
          "It's found by the compiler while translating source code into machine code",
          "It only manifests while the program executes, depending on the specific data or control flow at that moment",
          "It's a cosmetic issue with no real effect",
          "It always crashes the program immediately, with no way to continue",
        ],
        answerIndex: 1,
        explanation:
          "Runtime errors are tied to execution state, actual values, memory, and control flow, which only exists once the program is actually running.",
      },
    ],
    cpp: [
      {
        question: "What typically happens when a C++ program divides an int by zero?",
        options: [
          "It throws a catchable C++ exception automatically",
          "Undefined behavior, often a crash like a floating point exception",
          "It silently returns 0",
          "g++ refuses to compile the program",
        ],
        answerIndex: 1,
        explanation:
          "Like C, integer division by zero in C++ is undefined behavior and is not automatically turned into a catchable exception.",
      },
      {
        question: "What happens if a C++ program recurses infinitely with no base case?",
        options: [
          "A compile-time error",
          "A runtime stack overflow crash",
          "g++ automatically converts it to a loop",
          "Nothing, C++ detects and prevents infinite recursion",
        ],
        answerIndex: 1,
        explanation:
          "Each recursive call consumes stack space; without a base case the stack is eventually exhausted, crashing the program at runtime.",
      },
      {
        question: "What happens when you dereference a null or dangling pointer in C++?",
        options: [
          "g++ rejects the dereference at compile time",
          "Undefined behavior at runtime, commonly a segmentation fault",
          "C++ returns a special NullObject",
          "It's automatically converted to a safe no-op",
        ],
        answerIndex: 1,
        explanation:
          "Null and dangling pointer dereferences are classic undefined behavior, discoverable only when that exact line of code executes.",
      },
      {
        question: "Calling .at(10) on a std::vector with only 3 elements:",
        options: [
          "Silently returns 0",
          "Throws a runtime std::out_of_range exception",
          "Is rejected by g++ at compile time",
          "Returns garbage with no check at all, like operator[]",
        ],
        answerIndex: 1,
        explanation:
          "Unlike operator[], which performs no bounds checking, .at() explicitly checks the index and throws std::out_of_range at runtime if it's invalid.",
      },
      {
        question: "try/catch in C++ is used to:",
        options: [
          "Prevent compile-time errors from occurring",
          "Catch and handle exceptions thrown while the program runs",
          "Catch syntax errors before the file compiles",
          "Replace the need for a compiler",
        ],
        answerIndex: 1,
        explanation:
          "Exception handling with try/catch only deals with runtime exceptions, compile-time errors must be fixed in the source before the program can even be built.",
      },
      {
        question: "Using `new` to allocate memory without ever calling the matching `delete` causes:",
        options: [
          "A compile-time warning that stops the build",
          "A runtime memory leak, memory usage keeps growing as the program runs",
          "Automatic cleanup once the pointer goes out of scope",
          "g++ rejects programs that don't pair every new with a delete",
        ],
        answerIndex: 1,
        explanation:
          "C++ has no garbage collector for raw `new`/`delete`, memory you forget to release stays reserved for the life of the process, a purely runtime resource problem.",
      },
      {
        question: "What happens if you call a virtual function through a pointer to an already-`delete`d object?",
        options: [
          "g++ detects the use-after-free at compile time",
          "Undefined behavior at runtime, a classic use-after-free bug",
          "The call silently does nothing",
          "C++ automatically nulls the pointer after delete",
        ],
        answerIndex: 1,
        explanation:
          "`delete` doesn't null the pointer for you; calling through it afterward accesses freed memory, which is undefined behavior only observable once that call actually happens.",
      },
      {
        question: 'What does std::stoi("abc") do when given a non-numeric string?',
        options: [
          "Returns 0 silently",
          "Throws a runtime std::invalid_argument exception",
          "Is rejected by g++ at compile time",
          "Returns the ASCII code of 'a'",
        ],
        answerIndex: 1,
        explanation:
          "std::stoi can only tell a string isn't numeric once it actually tries to parse it, a fact about the runtime value, not something visible in the source.",
      },
      {
        question: "When is a std::bad_alloc exception thrown?",
        options: [
          "Whenever you declare a pointer variable",
          "At runtime, when `new` fails to obtain the requested memory (e.g. the system is out of memory)",
          "At compile time, if g++ thinks the allocation is too large",
          "Only when you forget to #include <new>",
        ],
        answerIndex: 1,
        explanation:
          "Memory availability is a property of the running system, not the source code, std::bad_alloc can only be thrown once an actual allocation attempt fails during execution.",
      },
      {
        question: "Why is the division-by-zero crash in divide.cpp a runtime error rather than a compile-time one?",
        options: [
          "Because g++ is a slow compiler",
          "Because it only occurs once the program executes with b equal to 0",
          "Because cout is involved",
          "It's actually a compile-time error",
        ],
        answerIndex: 1,
        explanation:
          "The compiler cannot know what value b will hold at execution time, the fault only manifests once that specific line actually runs.",
      },
    ],
    java: [
      {
        question: "What does the JVM do when Main.java divides an int by zero at runtime?",
        options: [
          "Silently returns 0",
          "Throws an ArithmeticException",
          "Crashes the JVM process with no message",
          "javac would have already stopped this",
        ],
        answerIndex: 1,
        explanation:
          "Unlike C/C++, Java explicitly detects integer division by zero at runtime and throws java.lang.ArithmeticException.",
      },
      {
        question: "Which of these is a classic Java runtime error?",
        options: [
          "A missing closing brace",
          "An undeclared variable",
          "NullPointerException from calling a method on a null reference",
          "A method with a misspelled return type keyword",
        ],
        answerIndex: 2,
        explanation:
          "NullPointerException only appears once the specific code path executes with a null reference, it can't be known from the source text alone.",
      },
      {
        question: "Which statement about Java exceptions is true?",
        options: [
          "All exceptions must be declared with throws or caught",
          "Checked exceptions must be declared or caught; unchecked (RuntimeException) exceptions do not have to be",
          "Unchecked exceptions are caught by javac before the program runs",
          "Java has no distinction between exception types",
        ],
        answerIndex: 1,
        explanation:
          "Java's compiler enforces handling for checked exceptions (like IOException), but unchecked exceptions such as ArithmeticException or NullPointerException are only ever detected while the program runs.",
      },
      {
        question: "Accessing arr[10] on an int[5] array in Java causes:",
        options: [
          "A compile-time error, since array size is fixed",
          "A runtime ArrayIndexOutOfBoundsException",
          "Automatic resizing of the array",
          "Returns 0 silently",
        ],
        answerIndex: 1,
        explanation:
          "Java does bounds-check array access, but only while the program runs, an invalid index throws ArrayIndexOutOfBoundsException at that moment, not before.",
      },
      {
        question: "Casting an Object that actually holds a String into an Integer in Java causes:",
        options: [
          "A compile-time error",
          "A runtime ClassCastException",
          "It silently succeeds with a null value",
          "A NullPointerException",
        ],
        answerIndex: 1,
        explanation:
          "The compiler only checks that the cast syntax is legal; whether the object's actual runtime type supports it is verified at runtime, throwing ClassCastException if it doesn't.",
      },
      {
        question: "Infinite recursion with no base case in Java eventually causes:",
        options: [
          "A compile-time error",
          "A runtime StackOverflowError",
          "The JVM automatically converts it to an iterative loop",
          "Nothing, Java allows unlimited recursion depth",
        ],
        answerIndex: 1,
        explanation:
          "Each call frame consumes stack space; once the JVM's stack limit is exhausted it throws StackOverflowError, necessarily at runtime, since it depends on how many times the method actually got called.",
      },
      {
        question: 'What happens when you call .equals() on a null reference, e.g. `str.equals("x")` where str is null?',
        options: [
          "It returns false",
          "It throws a NullPointerException at runtime",
          "javac rejects the call at compile time",
          "It silently returns null",
        ],
        answerIndex: 1,
        explanation:
          "Calling any instance method on a null reference fails the moment the JVM tries to dispatch it, a runtime failure, since nullness is a runtime property of the reference.",
      },
      {
        question: 'What does Integer.parseInt("abc") throw?',
        options: [
          "A compile-time error",
          "A runtime NumberFormatException",
          "It returns 0",
          "A NullPointerException",
        ],
        answerIndex: 1,
        explanation:
          "parseInt can only discover the string isn't a valid number once it actually tries to parse it during execution.",
      },
      {
        question: "If a try block throws and a matching catch handles it, what happens to an attached finally block?",
        options: [
          "It's skipped, since the exception was already handled",
          "It always runs afterward, regardless of whether an exception was thrown or caught",
          "It only runs if no catch block matched",
          "It replaces the catch block entirely",
        ],
        answerIndex: 1,
        explanation:
          "finally is guaranteed to run after the try/catch completes (barring a JVM exit), making it the standard place for runtime cleanup logic.",
      },
      {
        question: "What typically causes a java.lang.OutOfMemoryError?",
        options: [
          "A missing import statement",
          "The JVM heap being exhausted at runtime, often from excessive allocation or lingering object references",
          "A compile-time type mismatch",
          "Calling a method before it's defined",
        ],
        answerIndex: 1,
        explanation:
          "Memory pressure is a runtime condition, the JVM only throws OutOfMemoryError once an actual allocation can't be satisfied during execution.",
      },
    ],
    python: [
      {
        question: "What does Python raise when dividing a number by zero at runtime?",
        options: ["ZeroDivisionError", "ValueError", "SyntaxError", "Nothing, it returns float('inf')"],
        answerIndex: 0,
        explanation:
          "Python explicitly checks for a zero divisor and raises ZeroDivisionError at the moment the division executes.",
      },
      {
        question: "Why is ZeroDivisionError considered a runtime error rather than a compile-time one?",
        options: [
          "Because Python has no compiler or parser at all",
          "Because it depends on the value b holds when that line actually executes",
          "Because it happens inside a print() call",
          "It's actually raised before the script starts",
        ],
        answerIndex: 1,
        explanation: "The interpreter parses `a / b` just fine; the error only exists because of the specific runtime value of b.",
      },
      {
        question: "Which of these is a common Python runtime error?",
        options: [
          "Forgetting a colon after an if statement",
          "Misspelling the word 'def'",
          "IndexError from accessing list[10] on a 3-item list",
          "Mismatched parentheses",
        ],
        answerIndex: 2,
        explanation:
          "IndexError, like ZeroDivisionError, depends on runtime state (the list's actual length) and can't be known from the source text alone.",
      },
      {
        question: "What happens when you call a function that was never defined?",
        options: [
          "A compile-time error, since Python checks all names ahead of time",
          "A runtime NameError, raised only when that line executes",
          "Python creates an empty function automatically",
          "A SyntaxError before the script starts running",
        ],
        answerIndex: 1,
        explanation:
          "Python resolves names lazily, line by line, as the interpreter runs the script, an undefined name only becomes a problem the moment execution actually reaches it.",
      },
      {
        question: "What does int('abc') raise in Python?",
        options: ["A TypeError, caught at compile time", "A ValueError, raised at runtime", "It returns 0", "A SyntaxError"],
        answerIndex: 1,
        explanation:
          "'abc' is a syntactically valid string, Python can't know it's not a valid number until int() actually tries to parse it while running, raising ValueError at that point.",
      },
      {
        question: "What happens when you evaluate 'a' + 5 in Python?",
        options: [
          "Python automatically converts 5 to a string",
          "A runtime TypeError, since str and int can't be combined with +",
          "A compile-time error",
          "The result is NaN",
        ],
        answerIndex: 1,
        explanation:
          "Python doesn't type-check expressions ahead of time, it only discovers the mismatched operand types for + once that line actually executes, raising TypeError.",
      },
      {
        question: "What happens on infinite or too-deep recursion in Python?",
        options: [
          "A SyntaxError before the script runs",
          "A runtime RecursionError once Python's recursion limit is hit",
          "The interpreter automatically converts it into a loop",
          "Nothing, Python allows unlimited recursion depth",
        ],
        answerIndex: 1,
        explanation:
          "Python tracks call depth and raises RecursionError once a built-in limit is exceeded, necessarily at runtime, since it depends on how many calls actually happened.",
      },
      {
        question: "Calling open('missing.txt') on a file that doesn't exist causes:",
        options: [
          "A compile-time error",
          "A runtime FileNotFoundError",
          "Python creates the file silently and opens it empty",
          "A SyntaxError",
        ],
        answerIndex: 1,
        explanation:
          "Whether a file exists on disk can only be known when open() actually tries to access it, a fact about the runtime environment, not the source code.",
      },
      {
        question: "What does accessing a dictionary key that doesn't exist raise?",
        options: ["IndexError", "A runtime KeyError", "A compile-time error", "It returns None silently"],
        answerIndex: 1,
        explanation:
          "Dictionaries raise KeyError the moment a lookup fails, whether a key exists depends on the dictionary's runtime contents, not anything visible in the source.",
      },
      {
        question: "What does calling a method on None, e.g. `None.append(1)`, raise?",
        options: [
          "A compile-time TypeError",
          "A runtime AttributeError: 'NoneType' object has no attribute 'append'",
          "It silently does nothing",
          "A SyntaxError",
        ],
        answerIndex: 1,
        explanation:
          "Python only discovers that None has no append method once it actually tries to look up and call that attribute at runtime.",
      },
    ],
  },

  match: {
    c: [
      { id: "divzero", term: "Division by zero", definition: "Undefined behavior, typically a crash such as SIGFPE" },
      { id: "segfault", term: "Segmentation fault", definition: "A runtime error from accessing memory the process doesn't own" },
      { id: "leak", term: "Memory leak", definition: "Forgetting to free() memory, so usage keeps growing while the program runs" },
      { id: "uninitvar", term: "Uninitialized variable", definition: "Reading garbage stack data, undefined behavior observed only at runtime" },
      { id: "overflow", term: "Buffer overflow", definition: "Writing past a buffer's bounds, corrupting adjacent memory at runtime" },
      { id: "stackoverflow", term: "Stack overflow", definition: "Exhausting the call stack through uncontrolled recursion" },
    ],
    cpp: [
      { id: "divzero", term: "Division by zero", definition: "Undefined behavior, typically a crash such as SIGFPE" },
      { id: "outofrange", term: "std::out_of_range", definition: "Thrown by vector::at() for an invalid index, at runtime" },
      { id: "dangling", term: "Dangling pointer", definition: "A pointer to memory that has already been delete'd" },
      { id: "badalloc", term: "std::bad_alloc", definition: "Thrown at runtime when `new` fails to obtain memory" },
      { id: "leak", term: "Memory leak", definition: "Forgetting to pair `new` with `delete`, so usage keeps growing" },
      { id: "trycatch", term: "try / catch", definition: "Handles exceptions thrown while the program is running" },
    ],
    java: [
      { id: "npe", term: "NullPointerException", definition: "Calling a method or accessing a field on a null reference" },
      { id: "arith", term: "ArithmeticException", definition: "Thrown when dividing an int by zero" },
      { id: "aioobe", term: "ArrayIndexOutOfBoundsException", definition: "Accessing an invalid array index at runtime" },
      { id: "cce", term: "ClassCastException", definition: "An invalid cast discovered only once it actually runs" },
      { id: "soe", term: "StackOverflowError", definition: "The call stack is exhausted by uncontrolled recursion" },
      { id: "oome", term: "OutOfMemoryError", definition: "The JVM heap is exhausted while the program is running" },
    ],
    python: [
      { id: "zde", term: "ZeroDivisionError", definition: "Raised when dividing by zero" },
      { id: "indexerr", term: "IndexError", definition: "Accessing an invalid list index at runtime" },
      { id: "keyerr", term: "KeyError", definition: "Looking up a dictionary key that doesn't exist" },
      { id: "attrerr", term: "AttributeError", definition: "Calling a method/attribute an object doesn't actually have, e.g. on None" },
      { id: "nameerr", term: "NameError", definition: "Using a name that was never defined, discovered only when that line runs" },
      { id: "recursionerr", term: "RecursionError", definition: "Python's recursion limit was exceeded at runtime" },
    ],
  },

  complexity: {
    time: "O(1)",
    space: "O(1)",
    explanation:
      "This program (in every language) performs a fixed, input-independent sequence of operations: two assignments, one division, and one print, whether or not that division crashes. A crash changes what happens, not how much work scales with an input size n, since there's no n here at all; the operation count is a small constant either way.",
    proof: `Let n denote an input size (there is none here, so the argument holds vacuously
for any n, exactly as with a no-input program).

Time complexity
---------------
Let T(n) be the number of elementary operations executed before the program
halts (whether it halts normally or via an uncaught error).
The program performs exactly k fixed steps: 2 assignments, 1 division, and
1 output/error-reporting call. So T(n) = k for all n, independent of n.

By the definition of Big-O (f(n) = O(g(n)) iff there exist c > 0, n0 >= 0 with
f(n) <= c * g(n) for all n >= n0), choosing g(n) = 1, c = k, n0 = 0 gives
T(n) = k = k * 1 = c * g(n) for all n >= 0. Hence T(n) = O(1). QED.

Space complexity
-----------------
Let S(n) be the memory used beyond the input. Only two fixed-size integers
(a and b) and one fixed-size stack frame exist at any point, no data
structure whose size depends on n is ever allocated. So S(n) = c' for a
constant c', and by the same substitution S(n) = O(1). QED.

Why this matters: whether code crashes or not is a correctness property, not
a complexity property. A program can be O(1) and still be wrong, this
example is exactly that: constant-time, constant-space, and broken for b = 0.`,
  },

  referenceTable: {
    c: {
      title: "Common Runtime Errors",
      columns: ["Error Type", "Example", "What Triggers It"],
      rows: [
        ["Division by zero", "int r = a / b; // b == 0", "Undefined behavior the instant the division executes with a zero divisor."],
        ["Stack overflow", "Infinite/too-deep recursion with no base case", "Each call pushes a stack frame until the stack's memory limit is exceeded."],
        ["Array out of bounds", "int arr[5]; arr[10] = 1;", "C performs no bounds checking, invalid access is only observable once that line runs."],
        ["Signed integer overflow", "INT_MAX + 1", "Undefined behavior; in practice the bits usually wrap silently at runtime."],
        ["Segmentation fault", "*badPtr = 1; // bad pointer", "The OS kills the process the instant it touches memory it doesn't own."],
        ["Memory leak", "malloc() without a matching free()", "Allocated memory stays reserved for the life of the process, discovered only as usage grows."],
        ["Uninitialized variable read", "int x; printf(\"%d\", x);", "The value is whatever garbage bits were already in that stack memory at that moment."],
        ["Buffer overflow", "strcpy(small_buf, long_string);", "Writing past a buffer's end corrupts adjacent memory, depends entirely on runtime input."],
      ],
    },
    cpp: {
      title: "Common Runtime Errors",
      columns: ["Error Type", "Example", "What Triggers It"],
      rows: [
        ["Division by zero", "int r = a / b; // b == 0", "Undefined behavior the instant the division executes with a zero divisor."],
        ["Stack overflow", "Infinite/too-deep recursion with no base case", "Each call consumes stack space until it's exhausted."],
        ["Null/dangling pointer dereference", "int *p = nullptr; *p = 1;", "Accessing through an invalid pointer is only checked by the OS the moment it happens."],
        ["std::out_of_range", "vec.at(10); // vec has 3 elements", ".at() explicitly bounds-checks and throws only when the index is actually used."],
        ["Use-after-free", "delete obj; obj->method();", "delete doesn't null the pointer, calling through it afterward touches freed memory."],
        ["Memory leak", "new T() without a matching delete", "Memory stays reserved for the life of the process, discovered only as usage grows."],
        ["std::invalid_argument", "std::stoi(\"abc\")", "stoi can only tell the string isn't numeric once it actually tries to parse it."],
        ["std::bad_alloc", "new T[hugeSize]", "Thrown only once an actual allocation attempt fails against available memory."],
      ],
    },
    java: {
      title: "Common Runtime Errors",
      columns: ["Error Type", "Example", "What Triggers It"],
      rows: [
        ["ArithmeticException", "int r = a / b; // b == 0", "The JVM explicitly checks for a zero divisor at the moment of division."],
        ["NullPointerException", "str.equals(\"x\"); // str is null", "Calling a method on a null reference fails the instant the JVM dispatches it."],
        ["ArrayIndexOutOfBoundsException", "int[] a = new int[5]; a[10] = 1;", "Java bounds-checks array access, but only while the program runs."],
        ["ClassCastException", "(Integer) someObjectThatIsAString", "The cast's legality is only verified against the object's actual runtime type."],
        ["StackOverflowError", "Infinite/too-deep recursion with no base case", "Each call frame consumes stack space until the JVM's limit is exhausted."],
        ["NumberFormatException", "Integer.parseInt(\"abc\")", "parseInt can only discover invalid input once it actually tries to parse it."],
        ["OutOfMemoryError", "Excessive allocation or lingering references", "Thrown only once the JVM heap is actually exhausted during execution."],
      ],
    },
    python: {
      title: "Common Runtime Errors",
      columns: ["Error Type", "Example", "What Triggers It"],
      rows: [
        ["ZeroDivisionError", "a / b  # b == 0", "Python checks for a zero divisor at the moment the division executes."],
        ["IndexError", "my_list[10]  # 3-item list", "Depends on the list's actual length at that point in execution."],
        ["KeyError", "my_dict[\"missing\"]", "Raised the moment a dictionary lookup fails against its current contents."],
        ["AttributeError", "None.append(1)", "Python only discovers the attribute doesn't exist once it looks it up at runtime."],
        ["NameError", "undefined_function()", "Names are resolved lazily as the interpreter runs, line by line."],
        ["ValueError", "int(\"abc\")", "int() can only tell the string isn't numeric once it actually tries to parse it."],
        ["TypeError", "\"a\" + 5", "Python discovers the mismatched operand types only once that line actually executes."],
        ["RecursionError", "Infinite/too-deep recursion", "Raised once Python's call-depth limit is exceeded during execution."],
        ["FileNotFoundError", "open(\"missing.txt\")", "Whether a file exists on disk is only known when open() actually tries to access it."],
      ],
    },
  },
};
