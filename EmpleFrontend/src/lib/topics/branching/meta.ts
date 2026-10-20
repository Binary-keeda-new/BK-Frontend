import type { LearnInfo } from "@/lib/engine/types";

export const branchingLearnInfo: LearnInfo = {
  whatIsIt:
    "Branching lets a program run different code depending on a condition. if / else if / else is the most common form: it evaluates conditions top to bottom and runs the first branch whose condition is true.",
  whyUseful:
    "Programs need to react differently to different inputs — without branching, every run of a program would do exactly the same thing regardless of its data.",
  howItWorks: [
    "Evaluate the first condition. If true, run that branch and skip the rest entirely.",
    "Otherwise, move to the next else-if condition and repeat.",
    "If none of the conditions are true, run the final else (if present).",
  ],
  limitations: [
    "Long chains of else-if get hard to read; a switch statement is often clearer when branching on a single value's exact match against several discrete options (rather than ranges like positive/negative/zero).",
  ],
};
