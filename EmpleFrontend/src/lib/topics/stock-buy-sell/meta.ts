import type { LearnInfo } from "@/lib/engine/types";

export const stockBuySellLearnInfo: LearnInfo = {
  problemStatement: {
    description:
      "Given an array of daily stock prices, choose a single day to buy and a later single day to sell so as to maximize profit. If no profitable trade exists, the answer is 0.",
    constraints: [
      "1 <= prices.length <= 10^5",
      "0 <= prices[i] <= 10^4",
      "The sell day must come strictly after the buy day",
      "At most one buy and one sell transaction is allowed",
    ],
    example: {
      input: "prices = [7, 1, 5, 3, 6, 4]",
      output: "5",
      explanation: "Buy on day 1 at price 1 and sell on day 4 at price 6 for a profit of 6 - 1 = 5, the best achievable.",
    },
  },
  whatIsIt:
    "Given a day-by-day stock price history, find the maximum profit from a single buy followed by a single later sell.",
  whyUseful:
    "A brute-force check of every (buy day, sell day) pair costs O(n²). This one-pass approach finds the same answer in O(n) by never needing to look backward.",
  howItWorks: [
    "Scan left to right, tracking the lowest price seen so far — that's always the best possible buy day up to this point.",
    "At each day, compute the profit if sold today against that running minimum.",
    "Keep the best profit seen across the whole scan.",
    "After checking, update the running minimum if today's price is even lower.",
  ],
  limitations: ["Models exactly one buy and one sell — a different (still greedy) approach is needed if unlimited transactions are allowed."],
  diagram: `<svg viewBox="0 0 640 170" xmlns="http://www.w3.org/2000/svg" width="100%" style="max-width:640px">
  <defs>
    <marker id="arrow-stock-buy-sell" markerWidth="8" markerHeight="8" refX="4" refY="4" orient="auto">
      <path d="M0,0 L8,4 L0,8 Z" fill="var(--text-muted)" />
    </marker>
  </defs>
  <text x="20" y="18" font-family="system-ui, sans-serif" font-size="12" fill="var(--text-secondary)">Prices [7, 1, 5, 3, 6, 4] — buy low on day 1, sell high on day 4</text>
  <polyline points="60,36 150,108 240,60 330,84 420,48 510,72" fill="none" stroke="var(--text-secondary)" stroke-width="2" />
  <circle cx="60" cy="36" r="4" fill="var(--text-muted)" /><text x="60" y="140" font-size="10" fill="var(--text-muted)" text-anchor="middle">day0: 7</text>
  <circle cx="150" cy="108" r="6" fill="var(--accent-green)" stroke="var(--accent-green)" stroke-width="2" /><text x="150" y="140" font-size="10" fill="var(--accent-green)" text-anchor="middle">day1: 1 (buy)</text>
  <circle cx="240" cy="60" r="4" fill="var(--text-muted)" /><text x="240" y="140" font-size="10" fill="var(--text-muted)" text-anchor="middle">day2: 5</text>
  <circle cx="330" cy="84" r="4" fill="var(--text-muted)" /><text x="330" y="140" font-size="10" fill="var(--text-muted)" text-anchor="middle">day3: 3</text>
  <circle cx="420" cy="48" r="6" fill="var(--accent-cyan)" stroke="var(--accent-cyan)" stroke-width="2" /><text x="420" y="140" font-size="10" fill="var(--accent-cyan)" text-anchor="middle">day4: 6 (sell)</text>
  <circle cx="510" cy="72" r="4" fill="var(--text-muted)" /><text x="510" y="140" font-size="10" fill="var(--text-muted)" text-anchor="middle">day5: 4</text>
  <path d="M150,108 L150,36" stroke="var(--accent-green)" stroke-width="1" stroke-dasharray="3 3" />
  <path d="M420,48 L420,36" stroke="var(--accent-cyan)" stroke-width="1" stroke-dasharray="3 3" />
  <path d="M158,30 L412,30" stroke="var(--accent-cyan)" stroke-width="1.5" marker-end="url(#arrow-stock-buy-sell)" />
  <text x="560" y="34" font-size="12" fill="var(--accent-cyan)">profit = 5</text>
</svg>`,
};
