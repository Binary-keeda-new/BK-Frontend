
import type { TopicContent } from "@/features/visualizer/lib/content-types";

export const helloWorldContent: TopicContent = {
  fileName: {
    c: "hello.c",
    cpp: "hello.cpp",
    java: "Main.java",
    python: "hello.py",
  },

  code: {
    c: `#include <stdio.h>

int main() {
    printf("Hello, World!\\n");
    return 0;
}`,
    cpp: `#include <iostream>
using namespace std;

int main() {
    cout << "Hello, World!" << endl;
    return 0;
}`,
    java: `public class Main {
    public static void main(String[] args) {
        System.out.println("Hello, World!");
    }
}`,
    python: `print("Hello, World!")`,
  },

  pipeline: {
    c: [
      {
        stageLabel: "Write Source Code",
        detail: "hello.c is written using <stdio.h>, the C standard library header for input/output.",
        line: 1,
      },
      {
        stageLabel: "Compile",
        detail: "gcc compiles hello.c into machine code and links the C standard library, producing an executable: hello.exe",
        line: 3,
      },
      {
        stageLabel: "Load & Execute",
        detail: "The OS loader loads hello.exe into memory. The CPU begins executing machine instructions starting at main().",
        line: 3,
      },
      {
        stageLabel: "Function Call",
        detail: "main() calls printf(), which writes the string into the stdout output buffer.",
        line: 4,
      },
      {
        stageLabel: "Program Output",
        detail: "The buffer is flushed to the terminal. main() returns 0, telling the OS the program finished successfully.",
        line: 4,
        output: "Hello, World!",
      },
      {
        stageLabel: "Return 0 (Success)",
        detail: "return 0; hands control back to the OS, reporting a successful exit code.",
        line: 5,
        output: "Hello, World!",
      },
      {
        stageLabel: "End of Program",
        detail: "The closing } marks the end of main(), there's no more code left to run.",
        line: 6,
        output: "Hello, World!",
      },
    ],
    cpp: [
      {
        stageLabel: "Write Source Code",
        detail: "hello.cpp is written using <iostream>, which provides cout for console output.",
        line: 1,
      },
      {
        stageLabel: "Compile",
        detail: "g++ compiles hello.cpp into machine code and links the C++ standard library, producing an executable: hello.exe",
        line: 4,
      },
      {
        stageLabel: "Load & Execute",
        detail: "The OS loader loads hello.exe into memory. The CPU begins executing instructions starting at main().",
        line: 4,
      },
      {
        stageLabel: "Function Call",
        detail: 'main() streams "Hello, World!" into cout, the standard output stream object.',
        line: 5,
      },
      {
        stageLabel: "Program Output",
        detail: "endl flushes the stream to the terminal. main() returns 0 for a successful exit.",
        line: 5,
        output: "Hello, World!",
      },
      {
        stageLabel: "Return 0 (Success)",
        detail: "return 0; hands control back to the OS, reporting a successful exit code.",
        line: 6,
        output: "Hello, World!",
      },
      {
        stageLabel: "End of Program",
        detail: "The closing } marks the end of main(), there's no more code left to run.",
        line: 7,
        output: "Hello, World!",
      },
    ],
    java: [
      {
        stageLabel: "Write Source Code",
        detail: "Main.java is written. The public class name (Main) must match the file name exactly.",
        line: 1,
      },
      {
        stageLabel: "Compile",
        detail: "javac compiles Main.java into platform-independent bytecode: Main.class",
        line: 1,
      },
      {
        stageLabel: "Load & Execute",
        detail: "The JVM loads Main.class, verifies it, and starts interpreting (or JIT-compiling) the bytecode from main().",
        line: 2,
      },
      {
        stageLabel: "Function Call",
        detail: "main() calls System.out.println(), which writes to the standard output stream.",
        line: 3,
      },
      {
        stageLabel: "Program Output",
        detail: "The JVM flushes output to the terminal and the process exits.",
        line: 3,
        output: "Hello, World!",
      },
      {
        stageLabel: "End of main()",
        detail: "The closing } here ends the main method, void methods like main() don't use a return statement to finish.",
        line: 4,
        output: "Hello, World!",
      },
      {
        stageLabel: "End of Program",
        detail: "The final } closes the Main class itself, the whole file ends here.",
        line: 5,
        output: "Hello, World!",
      },
    ],
    python: [
      {
        stageLabel: "Write Source Code",
        detail: "hello.py is written. There's no required main() function or build step to get started.",
        line: 1,
      },
      {
        stageLabel: "Parse",
        detail: "The CPython interpreter parses hello.py and compiles it on the fly into internal bytecode, no separate build step for you to run.",
        line: 1,
      },
      {
        stageLabel: "Load & Execute",
        detail: "The Python virtual machine executes the bytecode top to bottom, one line at a time.",
        line: 1,
      },
      {
        stageLabel: "Function Call",
        detail: "The built-in print() function is called with the string argument.",
        line: 1,
      },
      {
        stageLabel: "Program Output",
        detail: "print() writes the string to stdout immediately, and the script ends.",
        line: 1,
        output: "Hello, World!",
      },
    ],
  },

  quiz: {
    c: [
      {
        question: "Which header file is required to use printf() in C?",
        options: ["<stdio.h>", "<stdlib.h>", "<string.h>", "<iostream>"],
        answerIndex: 0,
        explanation: "<stdio.h> declares printf, scanf, and other standard I/O functions.",
      },
      {
        question: "What does `return 0;` at the end of main() indicate?",
        options: [
          "The program crashed",
          "The program finished successfully",
          "The program is still running",
          "Nothing, it's optional",
        ],
        answerIndex: 1,
        explanation: "Returning 0 from main is the conventional way to tell the OS the program exited successfully.",
      },
      {
        question: "Which symbol ends most statements in C?",
        options: ["Colon :", "Semicolon ;", "Period .", "Comma ,"],
        answerIndex: 1,
        explanation: "C statements are terminated with a semicolon.",
      },
      {
        question: "What is the entry-point function every C program must define?",
        options: ["start()", "main()", "init()", "run()"],
        answerIndex: 1,
        explanation: "Execution always begins at main() in a C program.",
      },
      {
        question: "What does the `\\n` inside `printf(\"Hello, World!\\n\")` do?",
        options: [
          "Inserts a newline character, moving the next output to a new line",
          "Prints the literal text \\n",
          "Ends the program",
          "Declares a new variable",
        ],
        answerIndex: 0,
        explanation: "\\n is an escape sequence representing a newline character; printf interprets it specially rather than printing it literally.",
      },
    ],
    cpp: [
      {
        question: "Which header is needed for cout and cin?",
        options: ["<iostream>", "<stdio.h>", "<string>", "<fstream>"],
        answerIndex: 0,
        explanation: "<iostream> declares the standard stream objects cin and cout.",
      },
      {
        question: "What does `std::endl` do?",
        options: [
          "Ends the program",
          "Inserts a newline and flushes the output buffer",
          "Declares a variable",
          "Starts a comment",
        ],
        answerIndex: 1,
        explanation: "endl both inserts '\\n' and forces the stream buffer to flush.",
      },
      {
        question: "Which operator is used to send data to cout?",
        options: [">>", "<<", "->", "::"],
        answerIndex: 1,
        explanation: "<< is the stream insertion operator.",
      },
      {
        question: "What does `using namespace std;` let you do?",
        options: [
          "Import external files",
          "Skip writing std:: before standard library names",
          "Compile faster",
          "Avoid needing a main function",
        ],
        answerIndex: 1,
        explanation: "It brings every name from the std namespace into scope, so cout instead of std::cout works.",
      },
      {
        question: "What value does `main()` return in C++ if the closing `return 0;` line is omitted entirely?",
        options: [
          "0, the C++ standard specifically allows main to fall off the end, implicitly returning 0",
          "A compile error always occurs",
          "Undefined behavior, always",
          "-1, indicating failure",
        ],
        answerIndex: 0,
        explanation: "C++ (unlike C) specifically permits omitting return 0; at the end of main, falling off the end of main is defined to return 0, reporting success.",
      },
    ],
    java: [
      {
        question: "What must the name of the public class match?",
        options: ["The package name", "The file name", "The method name", "Nothing in particular"],
        answerIndex: 1,
        explanation: "A public class Main must live in a file named Main.java.",
      },
      {
        question: "Which method does the JVM look for to start running a Java program?",
        options: ["start()", "run()", "main(String[] args)", "init()"],
        answerIndex: 2,
        explanation: "public static void main(String[] args) is the required entry point.",
      },
      {
        question: "What does javac produce from Main.java?",
        options: ["Main.exe", "Main.class (bytecode)", "Main.o", "Main.obj"],
        answerIndex: 1,
        explanation: "javac compiles source into platform-independent .class bytecode files.",
      },
      {
        question: "Which object is used to print to the console in Java?",
        options: ["System.out", "Console.write", "print()", "stdout"],
        answerIndex: 0,
        explanation: "System.out is a PrintStream; println() is called on it.",
      },
      {
        question: "Why must the public class in a Java file be declared `public`, and what happens if the filename doesn't match it?",
        options: [
          "A public class must match its file's name exactly; a mismatch is a compile-time error",
          "public is optional and has no effect on filenames",
          "The filename only needs to match for private classes",
          "Java doesn't check filenames against class names at all",
        ],
        answerIndex: 0,
        explanation: "The Java language specification requires a public top-level class to live in a file named exactly ClassName.java, javac rejects the file otherwise.",
      },
    ],
    python: [
      {
        question: "What do you call to print text to the console in Python?",
        options: ["echo()", "printf()", "print()", "console.log()"],
        answerIndex: 2,
        explanation: "print() is the built-in function for console output in Python.",
      },
      {
        question: "Does Python require a main() function to run a script?",
        options: [
          "Yes, always",
          "No, code runs top to bottom from the first line",
          "Only in Python 3",
          "Only for large programs",
        ],
        answerIndex: 1,
        explanation: "Python has no mandatory entry point function; the interpreter executes statements in order.",
      },
      {
        question: "How does Python know where a block of code (like inside a function) ends?",
        options: ["A closing brace }", "A semicolon", "Consistent indentation", "An `end` keyword"],
        answerIndex: 2,
        explanation: "Python uses indentation level to define code blocks instead of braces or keywords.",
      },
      {
        question: "What happens when you run a .py file?",
        options: [
          "It must be compiled to an .exe first",
          "The interpreter parses and executes it directly",
          "It's sent to a remote server",
          "It converts to Java bytecode",
        ],
        answerIndex: 1,
        explanation: "CPython parses and executes the script directly, compiling to bytecode internally on the fly.",
      },
      {
        question: 'What does `print("Hello", "World", sep=", ")` output?',
        options: ["Hello, World", "HelloWorld", "Hello World", "Hello\\nWorld"],
        answerIndex: 0,
        explanation: "print()'s sep keyword argument controls what's inserted between multiple arguments, here a comma and space, instead of the default single space.",
      },
    ],
  },

  match: {
    c: [
      { id: "printf", term: "printf()", definition: "Prints formatted output to the console" },
      { id: "include", term: "#include", definition: "Preprocessor directive that inserts a header file's contents" },
      { id: "stdioh", term: "stdio.h", definition: "Standard I/O header declaring printf and scanf" },
      { id: "return0", term: "return 0;", definition: "Tells the OS the program exited successfully" },
      { id: "mainfn", term: "main()", definition: "The function where program execution begins" },
    ],
    cpp: [
      { id: "cout", term: "cout", definition: "Standard output stream object" },
      { id: "iostream", term: "iostream", definition: "Header providing input/output stream objects" },
      { id: "insertop", term: "<<", definition: "Stream insertion operator, sends data into a stream" },
      { id: "endl", term: "endl", definition: "Inserts a newline and flushes the output buffer" },
      { id: "mainfn", term: "main()", definition: "The function where program execution begins" },
    ],
    java: [
      { id: "println", term: "System.out.println()", definition: "Prints a line of text to the console" },
      { id: "mainsig", term: "public static void main", definition: "The method signature the JVM calls to start the program" },
      { id: "classkw", term: "class", definition: "Keyword that defines a blueprint for objects" },
      { id: "args", term: "String[] args", definition: "Command-line arguments passed into main" },
      { id: "classfile", term: ".class file", definition: "Compiled bytecode produced by javac" },
    ],
    python: [
      { id: "print", term: "print()", definition: "Built-in function that writes text to the console" },
      { id: "indent", term: "indentation", definition: "Defines code blocks instead of braces" },
      { id: "pyext", term: ".py", definition: "File extension for a Python script" },
      { id: "interp", term: "interpreter", definition: "Program that reads and executes Python source directly" },
      { id: "nosemi", term: "No semicolon needed", definition: "Statements end at the newline, not a punctuation mark" },
    ],
  },

  complexity: {
    time: "O(1)",
    space: "O(1)",
    explanation:
      "Hello World takes no input and performs a fixed sequence of steps: load a constant string literal, make one output call, and return. None of that work depends on a variable 'n', there's nothing to loop over and nothing that grows, so the running time and memory used are both constant, regardless of how many times you'd run the program or on what machine.",
    proof: `Let n denote the input size. Hello World has no input, so we reason about it as if n
were the size of an (empty) input, the argument still holds for any n.

Time complexity
---------------
Let T(n) be the number of elementary operations executed.
The program executes exactly k fixed instructions:
  1 load of the constant string "Hello, World!"
  1 call to the output routine (printf / cout<< / println / print)
  1 return/exit
So T(n) = k for every n, where k is a small constant (k = 3 here) that does not
depend on n.

Definition (Big-O): f(n) = O(g(n)) iff there exist constants c > 0 and n0 >= 0
such that f(n) <= c * g(n) for all n >= n0.

Choose g(n) = 1, c = k, n0 = 0:
  T(n) = k = k * 1 = c * g(n)  for all n >= 0.
The inequality holds for every n, so T(n) = O(1). QED.

Space complexity
-----------------
Let S(n) be the memory used beyond the input.
The only memory consumed is:
  - a fixed-size stack frame for main() (or the module-level frame in Python)
  - the string literal "Hello, World!", stored once in the binary's read-only
    data segment, size = 14 bytes regardless of n
No data structure whose size depends on n is ever allocated.
So S(n) = c' for a constant c', and by the same substitution (g(n)=1, c=c',
n0=0) we get S(n) = O(1). QED.

Why this matters: O(1) is the complexity floor, it's the benchmark every
other algorithm in this app (loops, recursion, searching, sorting) will be
measured against as their cost starts depending on n.`,
  },
};
