import type { LearnInfo } from "@/lib/engine/types";

export const loopsLearnInfo: LearnInfo = {
  whatIsIt:
    "A loop repeats a block of statements as long as a condition holds. A `for` loop is the natural choice when you know how many times to repeat in advance (like 'once per array element'); a `while` loop is for when the number of repeats depends on a condition checked at runtime.",
  whyUseful:
    "Loops let you process a collection or repeat an action without writing the same code n times — the alternative to recursion for problems with a clear, simple repetition.",
  howItWorks: [
    "Initialize a counter (i = 0).",
    "Check the condition (i < length) before each pass — if false, skip the body and exit.",
    "Run the loop body.",
    "Update the counter (i++), then check the condition again.",
  ],
  limitations: ["If the condition never becomes false, the loop runs forever — a common bug, usually from forgetting to update the counter or using the wrong comparison."],
};
