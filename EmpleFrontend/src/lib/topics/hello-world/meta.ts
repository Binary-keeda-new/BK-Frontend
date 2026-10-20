import type { LearnInfo } from "@/lib/engine/types";

export const helloWorldLearnInfo: LearnInfo = {
  whatIsIt:
    "\"Hello, World!\" is the traditional first program in any language — it does nothing but print a short message, which is just enough to prove your compiler/interpreter, editor, and run process all work together.",
  whyUseful:
    "It isolates the mechanics of running code (compiling, linking, interpreting, invoking) from the logic of a real program, so you can debug your setup before writing anything complex.",
  howItWorks: [
    "Compiled languages (C, C++, Java) first translate your source file into machine code or bytecode, then run the result.",
    "Interpreted languages (Python) read and execute your source directly, line by line, with no separate compile step.",
    "In every case, a print statement sends text to 'standard output' — normally your terminal.",
  ],
  limitations: ["This program has no input, no branching, and no state — it's a fixed starting point, not a template for real programs."],
};
