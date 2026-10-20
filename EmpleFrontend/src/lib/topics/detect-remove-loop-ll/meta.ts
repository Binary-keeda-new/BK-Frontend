import type { LearnInfo } from "@/lib/engine/types";

export const detectRemoveLoopLearnInfo: LearnInfo = {
  whatIsIt:
    "Floyd's Cycle Detection (\"tortoise and hare\") finds whether a linked list has a cycle — some node's next pointer leads back to an earlier node instead of ending in null — and, if so, exactly where the loop starts, so it can be removed.",
  whyUseful:
    "It solves the problem in O(n) time and O(1) extra space, without needing a hash set to remember every node visited.",
  howItWorks: [
    "Phase 1: a slow pointer advances 1 node at a time, a fast pointer advances 2. If there's a loop, the fast pointer eventually laps the slow one and they meet inside it; if the fast pointer hits null first, there's no loop.",
    "Phase 2: reset one pointer to the head, then advance both pointers one step at a time. The node where they meet this time is provably the start of the loop — this follows from the arithmetic of the distances involved (a classic, non-obvious result).",
    "Phase 3: walk forward from the loop's start until you find the node whose next pointer points back to it — that's the last node in the loop. Set its next to null to remove the loop.",
  ],
  limitations: ["If the list has no loop, phases 2 and 3 never run — phase 1 alone is enough to report that."],
};
