import type { LearnInfo } from "@/lib/engine/types";

export const sortLL012LearnInfo: LearnInfo = {
  whatIsIt:
    "Given a linked list whose nodes only ever hold 0, 1, or 2, rearrange it into sorted order in a single pass, without comparing values the way a general sort would.",
  whyUseful:
    "It's the linked-list cousin of the Dutch National Flag array problem: when values are drawn from a small fixed set, you can partition in O(n) time and O(1) extra space just by rewiring pointers, instead of paying for a full O(n log n) sort.",
  howItWorks: [
    "Walk the list once, routing each node's pointer into one of three sub-lists (0s, 1s, 2s) based on its value — no new nodes are created, existing nodes are just relinked.",
    "Concatenate the three sub-lists: the last node of the 0-list points to the first node of the 1-list, and the last node of the 1-list points to the first node of the 2-list.",
  ],
  limitations: ["Only works when values are restricted to a small, known set like {0, 1, 2} — for arbitrary values this reduces to a general sorting problem."],
};
