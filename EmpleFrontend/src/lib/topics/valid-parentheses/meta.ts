import type { LearnInfo } from "@/lib/engine/types";

export const validParenthesesLearnInfo: LearnInfo = {
  whatIsIt:
    "A classic stack problem: given a string of brackets (), [], {}, determine whether every opener has a matching, correctly-nested closer.",
  whyUseful:
    "This exact pattern — push on one kind of token, pop-and-check on its counterpart — shows up constantly: matching HTML/XML tags, validating nested function calls, parsing expressions, and balancing syntax in a compiler.",
  howItWorks: [
    "Walk the string left to right.",
    "On an opening bracket, push it onto a stack.",
    "On a closing bracket, check the stack's top: if it's the matching opener, pop it; otherwise the string is invalid immediately.",
    "After the full scan, the string is valid only if the stack ended up empty — a non-empty stack means some opener was never closed.",
  ],
  limitations: ["This implementation only recognizes (), [], {} — any other character is simply skipped rather than treated as invalid."],
};
