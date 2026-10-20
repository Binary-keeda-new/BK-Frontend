import type { LearnInfo } from "@/lib/engine/types";

export const rottenOrangesLearnInfo: LearnInfo = {
  whatIsIt:
    "Given a grid of fresh oranges, rotten oranges, and empty cells, find the minimum time (in minutes) until no fresh orange is left, where each minute every rotten orange rots its orthogonally-adjacent fresh neighbors.",
  whyUseful:
    "This is the canonical 'multi-source BFS' problem — it models anything that spreads outward simultaneously from several starting points at once (infection spread, fire spread, signal propagation).",
  howItWorks: [
    "Start a BFS queue with EVERY initially-rotten cell at once, not just one — this is what makes it 'multi-source'.",
    "Process the queue one full level at a time; each level processed corresponds to exactly one minute passing, since every rotten orange rots its neighbors simultaneously.",
    "Stop when the queue empties or no fresh oranges remain. If fresh oranges are still left, some were unreachable — the answer is -1.",
  ],
  limitations: ["Only considers the four orthogonal neighbors (up/down/left/right), not diagonals."],
};
