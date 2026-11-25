import type { LearnInfo } from "@/lib/engine/types";

export const minCoinsLearnInfo: LearnInfo = {
  problemStatement: {
    description:
      "Given a set of coin denominations, each available in unlimited supply, and a target amount, determine the minimum number of coins whose values sum to exactly that amount. If the target cannot be formed exactly with the given denominations, report that it's unreachable.",
    constraints: [
      "1 <= coins.length <= 10",
      "1 <= coins[i] <= 50",
      "0 <= target <= 30",
      "Each coin denomination may be reused an unlimited number of times.",
      "Coin values and the target are integers.",
    ],
    example: {
      input: "coins = [1, 3, 4], target = 6",
      output: "2",
      explanation: "3 + 3 = 6 using two coins — fewer than the 3 coins a greedy largest-first approach would pick (4 + 1 + 1).",
    },
  },
  whatIsIt:
    "Given a set of coin denominations and a target amount, find the minimum number of coins needed to make exactly that amount.",
  whyUseful:
    "It's the canonical example of when dynamic programming beats greedy: greedy picks the largest coin that fits at each step, but that's only optimal for 'canonical' coin systems (like real-world currency). DP always finds the true minimum, for any set of denominations.",
  howItWorks: [
    "This problem has optimal substructure (the best way to make amount i depends only on the best ways to make smaller amounts) and overlapping subproblems (many larger amounts reuse the same smaller amounts) — the two properties that make dynamic programming applicable.",
    "Build a table dp[0..target], where dp[0] = 0 (zero coins for zero amount).",
    "For each amount i from 1 to target, try every coin c ≤ i: if dp[i-c] is known, dp[i] = min(dp[i], dp[i-c] + 1).",
    "dp[target] is the answer — or unreachable if it stays undefined.",
  ],
  limitations: ["Assumes unlimited supply of each coin denomination (unbounded knapsack style) — a limited-supply variant needs a different table shape."],
  diagram: `<svg viewBox="0 0 640 190" xmlns="http://www.w3.org/2000/svg" width="100%" style="max-width:640px">
  <defs>
    <marker id="arrow-mincoins" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M0,0 L10,5 L0,10 z" fill="var(--accent-green)" />
    </marker>
  </defs>
  <text x="20" y="22" font-family="system-ui, sans-serif" font-size="12" fill="var(--text-secondary)">coins = [1, 3, 4], target = 6 — dp[i] = fewest coins to make amount i</text>
  <text x="58" y="50" font-size="11" fill="var(--text-muted)" text-anchor="middle">0</text>
  <rect x="40" y="58" width="36" height="36" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5"/>
  <text x="58" y="76" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">0</text>
  <text x="102" y="50" font-size="11" fill="var(--text-muted)" text-anchor="middle">1</text>
  <rect x="84" y="58" width="36" height="36" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5"/>
  <text x="102" y="76" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">1</text>
  <text x="146" y="50" font-size="11" fill="var(--text-muted)" text-anchor="middle">2</text>
  <rect x="128" y="58" width="36" height="36" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5"/>
  <text x="146" y="76" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">2</text>
  <text x="190" y="50" font-size="11" fill="var(--text-muted)" text-anchor="middle">3</text>
  <rect x="172" y="58" width="36" height="36" rx="5" stroke="var(--accent-green)" stroke-width="2" fill="var(--accent-green)" fill-opacity="0.12"/>
  <text x="190" y="76" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">1</text>
  <text x="234" y="50" font-size="11" fill="var(--text-muted)" text-anchor="middle">4</text>
  <rect x="216" y="58" width="36" height="36" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5"/>
  <text x="234" y="76" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">1</text>
  <text x="278" y="50" font-size="11" fill="var(--text-muted)" text-anchor="middle">5</text>
  <rect x="260" y="58" width="36" height="36" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5"/>
  <text x="278" y="76" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">2</text>
  <text x="322" y="50" font-size="11" fill="var(--text-muted)" text-anchor="middle">6</text>
  <rect x="304" y="58" width="36" height="36" rx="5" stroke="var(--accent-cyan)" stroke-width="2.5" fill="var(--accent-cyan)" fill-opacity="0.15"/>
  <text x="322" y="76" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">2</text>
  <path d="M190,96 C 230,128 280,128 318,98" fill="none" stroke="var(--accent-green)" stroke-width="1.5" marker-end="url(#arrow-mincoins)"/>
  <text x="255" y="138" font-size="12" fill="var(--text-secondary)" text-anchor="middle">dp[6] = dp[3] + 1 (use coin 3)</text>
  <text x="255" y="158" font-size="12" fill="var(--text-muted)" text-anchor="middle">minimum coins to make 6 = 2 (3 + 3)</text>
</svg>`,
};
