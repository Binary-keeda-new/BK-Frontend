import type { LearnInfo } from "@/lib/engine/types";

export const errorTypesLearnInfo: LearnInfo = {
  whatIsIt:
    "An error is any way a program fails to do what you intended. Errors fall into three categories that differ in WHEN they show up: syntax errors (before the program runs), runtime errors (while it's running), and logical errors (never — the program just gives a wrong answer).",
  whyUseful:
    "Each category needs a different debugging approach. A syntax error means read the compiler/parser's line number and fix the grammar. A runtime error means find the specific input or state that triggers the crash. A logical error means you need a test with a KNOWN correct answer to even detect it exists — nothing will tell you on its own.",
  howItWorks: [
    "Syntax errors are caught by the compiler (C/C++/Java) or the interpreter's parser (Python) before a single line executes.",
    "Runtime errors happen mid-execution, when a specific line hits an impossible operation — like dividing by zero.",
    "Logical errors produce no error signal at all. The program runs to completion and prints a confident, wrong answer.",
  ],
  limitations: [
    "These are illustrative examples, not an exhaustive taxonomy — real languages have finer-grained categories (Python's exception hierarchy, Java's checked vs. unchecked exceptions, compiler warnings vs. errors, and more).",
  ],
};
