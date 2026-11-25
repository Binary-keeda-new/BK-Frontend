import type { LearnInfo } from "@/lib/engine/types";

export const rottenOrangesLearnInfo: LearnInfo = {
  problemStatement: {
    description:
      "You are given an m x n grid where each cell is either empty, holds a fresh orange, or holds a rotten orange. Every minute, any fresh orange orthogonally adjacent (up, down, left, or right) to a rotten orange becomes rotten too. Return the minimum number of minutes until no fresh orange remains, or -1 if some fresh orange can never be reached.",
    constraints: [
      "1 <= rows, cols <= 10 (kept small so every minute is easy to follow)",
      "Each cell is exactly one of: empty, fresh, or rotten.",
      "All rotten oranges that exist at minute 0 rot their neighbors simultaneously — there can be more than one source.",
      "Only the four orthogonal neighbors count; diagonal adjacency does not spread rot.",
      "The grid is fixed for a given run (no cells change type mid-simulation except by rotting).",
    ],
    example: {
      input: "grid = [[rotten, fresh, fresh], [fresh, fresh, empty], [empty, fresh, fresh]]",
      output: "4",
      explanation:
        "Minute 1 rots (0,1) and (1,0); minute 2 rots (0,2) and (1,1); minute 3 rots (2,1); minute 4 rots (2,2). Every fresh orange is now rotten, so the answer is 4.",
    },
  },
  whatIsIt:
    "Given a grid of fresh oranges, rotten oranges, and empty cells, find the minimum time (in minutes) until no fresh orange is left, where each minute every rotten orange rots its orthogonally-adjacent fresh neighbors.",
  whyUseful:
    "This is the canonical 'multi-source BFS' problem — it models anything that spreads outward simultaneously from several starting points at once (infection spread, fire spread, signal propagation).",
  howItWorks: [
    "Start a BFS queue with EVERY initially-rotten cell at once, not just one — this is what makes it 'multi-source'.",
    "Process the queue one full level at a time; each level processed corresponds to exactly one minute passing, since every rotten orange rots its neighbors simultaneously.",
    "Stop when the queue empties or no fresh oranges remain. If fresh oranges are still left, some were unreachable — the answer is -1.",
    "Empty cells act like walls: they never carry rot and are simply skipped when checking a rotten cell's neighbors, so they can split the grid into unreachable pockets.",
  ],
  limitations: ["Only considers the four orthogonal neighbors (up/down/left/right), not diagonals."],
  diagram: `<svg viewBox="0 0 640 230" xmlns="http://www.w3.org/2000/svg" width="100%" style="max-width:640px">
  <text x="20" y="20" font-family="system-ui, sans-serif" font-size="12" fill="var(--text-secondary)">Snapshot at minute 2 — numbers show the minute each orange rotted</text>
  <rect x="40" y="40" width="36" height="36" rx="4" fill="var(--accent-red)" fill-opacity="0.25" stroke="var(--accent-cyan)" stroke-width="2.5" />
  <text x="58" y="58" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">0</text>
  <rect x="84" y="40" width="36" height="36" rx="4" fill="var(--accent-red)" fill-opacity="0.25" stroke="var(--border-subtle)" />
  <text x="102" y="58" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">1</text>
  <rect x="128" y="40" width="36" height="36" rx="4" fill="var(--accent-red)" fill-opacity="0.25" stroke="var(--border-subtle)" />
  <text x="146" y="58" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">2</text>
  <rect x="40" y="84" width="36" height="36" rx="4" fill="var(--accent-red)" fill-opacity="0.25" stroke="var(--border-subtle)" />
  <text x="58" y="102" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">1</text>
  <rect x="84" y="84" width="36" height="36" rx="4" fill="var(--accent-red)" fill-opacity="0.25" stroke="var(--border-subtle)" />
  <text x="102" y="102" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">2</text>
  <rect x="128" y="84" width="36" height="36" rx="4" fill="var(--bg-panel)" stroke="var(--border-subtle)" />
  <rect x="40" y="128" width="36" height="36" rx="4" fill="var(--bg-panel)" stroke="var(--border-subtle)" />
  <rect x="84" y="128" width="36" height="36" rx="4" fill="var(--accent-green)" fill-opacity="0.25" stroke="var(--border-subtle)" />
  <text x="102" y="146" font-size="11" fill="var(--text-muted)" text-anchor="middle" dominant-baseline="middle">fresh</text>
  <rect x="128" y="128" width="36" height="36" rx="4" fill="var(--accent-green)" fill-opacity="0.25" stroke="var(--border-subtle)" />
  <text x="146" y="146" font-size="11" fill="var(--text-muted)" text-anchor="middle" dominant-baseline="middle">fresh</text>
  <text x="200" y="100" font-family="system-ui, sans-serif" font-size="12" fill="var(--text-secondary)">(2,1) rots at minute 3,</text>
  <text x="200" y="118" font-family="system-ui, sans-serif" font-size="12" fill="var(--text-secondary)">(2,2) rots at minute 4</text>
  <rect x="200" y="160" width="16" height="16" rx="3" fill="var(--accent-red)" fill-opacity="0.25" stroke="var(--border-subtle)" />
  <text x="222" y="172" font-family="system-ui, sans-serif" font-size="11" fill="var(--text-muted)">rotten (labeled by minute)</text>
  <rect x="200" y="184" width="16" height="16" rx="3" fill="var(--accent-green)" fill-opacity="0.25" stroke="var(--border-subtle)" />
  <text x="222" y="196" font-family="system-ui, sans-serif" font-size="11" fill="var(--text-muted)">fresh, not yet reached</text>
  <rect x="40" y="184" width="16" height="16" rx="3" fill="var(--bg-panel)" stroke="var(--border-subtle)" />
  <text x="62" y="196" font-family="system-ui, sans-serif" font-size="11" fill="var(--text-muted)">empty (acts like a wall)</text>
</svg>`,
};
