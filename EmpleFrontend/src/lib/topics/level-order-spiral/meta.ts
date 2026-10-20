import type { LearnInfo } from "@/lib/engine/types";

export const spiralLearnInfo: LearnInfo = {
  whatIsIt:
    "A spiral (or zigzag) level-order traversal visits a tree level by level like normal BFS, but alternates direction each level: left-to-right, then right-to-left, then left-to-right again.",
  whyUseful:
    "It's a direct test of whether you really understand BFS mechanics, since the 'trick' (two stacks instead of one queue) only works because of how stacks reverse order compared to queues.",
  howItWorks: [
    "Stack 1 starts with just the root.",
    "Pop everything from stack 1 (outputting each node), pushing each one's children onto stack 2 in left-then-right order — this makes stack 2 pop them back out right-to-left.",
    "Pop everything from stack 2 (outputting each node), pushing each one's children onto stack 1 in right-then-left order — restoring left-to-right for the level after that.",
    "Repeat until both stacks are empty.",
  ],
  limitations: ["This models a binary tree only; adapting it to an n-ary tree requires tracking each node's full child list rather than just left/right."],
};
