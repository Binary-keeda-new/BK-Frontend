import type { LearnInfo } from "@/lib/engine/types";

export const programFlowLearnInfo: LearnInfo = {
  whatIsIt:
    "Program flow (or 'control flow') is the order in which a program's statements actually execute. By default, that order is simply top to bottom, one statement at a time.",
  whyUseful:
    "Understanding default top-to-bottom flow is the foundation for understanding everything that changes it later — loops that repeat flow, branches that skip parts of it, and function calls that jump to other code and come back.",
  howItWorks: [
    "The program counter starts at the first statement.",
    "Each statement runs completely before the next one starts.",
    "Variables declared earlier are available to statements later in the same scope.",
    "Without loops, branches, or function calls, every statement runs exactly once, in source order.",
  ],
  limitations: ["Real programs rarely run in a single straight line — see Loops, Branching, and Recursion for the constructs that redirect this default flow."],
};
