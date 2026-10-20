import type { LearnInfo } from "@/lib/engine/types";

export const switchCaseLearnInfo: LearnInfo = {
  whatIsIt:
    "A switch statement branches to one of several blocks of code based on the exact value of a single expression — an alternative to a long if / else-if chain when every condition tests the same variable for equality.",
  whyUseful:
    "It reads more clearly than a long if/else-if chain when branching on one variable's exact value, and in many C-family languages the compiler can turn a dense set of integer cases into an O(1) jump table instead of checking them one by one.",
  howItWorks: [
    "The switch expression is evaluated once.",
    "Execution jumps to the case label matching that value.",
    "Without a break, execution 'falls through' into the next case — almost always a bug unless done deliberately.",
    "The default case catches any value that didn't match a listed case.",
  ],
  limitations: [
    "Only tests exact equality against discrete values — not ranges or complex conditions (that's what if/else-if is for, see the Branching topic).",
    "Python has no C-style switch statement. This visualizer shows Python's traditional if/elif equivalent; a dict-based lookup (value → result) is the more 'Pythonic' option for simple cases like this one, and Python 3.10+ adds a more powerful match/case construct for structural pattern matching.",
  ],
};
