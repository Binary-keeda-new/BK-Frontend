import type { LearnInfo } from "@/lib/engine/types";

export const largestHistogramAreaLearnInfo: LearnInfo = {
  problemStatement: {
    description:
      "Given an array of non-negative integers representing the heights of adjacent histogram bars, each of width 1, find the area of the largest rectangle that can be formed from a contiguous run of bars, where the rectangle's height is limited by the shortest bar it spans.",
    constraints: [
      "1 <= number of bars <= 10 (the visualizer caps input at 10 bars so the chart stays readable).",
      "Each height is a non-negative integer, given as a comma-separated list.",
      "The rectangle's width must span a contiguous run of bars — no skipping bars.",
      "A bar of height 0 cannot contribute to a rectangle's height, though it can still split the histogram into separate regions.",
    ],
    example: {
      input: "heights = [2, 1, 5, 6, 2, 3]",
      output: "10",
      explanation: "Bars at indices 2 and 3 (heights 5 and 6) form a rectangle of height 5 (limited by the shorter bar) and width 2, giving area 10 — the largest possible here.",
    },
  },
  whatIsIt:
    "Given a histogram (a row of bars with given heights), find the area of the largest rectangle that fits entirely under the bars.",
  whyUseful:
    "A brute-force approach checks every pair of bars as a rectangle's edges (O(n²)). A monotonic stack finds the answer in O(n) by processing each bar's 'disqualification' exactly once — a core technique that generalizes to many other stack-based range problems.",
  howItWorks: [
    "Keep a stack of bar indices with increasing heights.",
    "When a shorter (or equal) bar arrives, it means every taller bar still on the stack can't extend any further right — pop them one at a time.",
    "Each popped bar's rectangle width spans from just after the new stack top to just before the current bar; its area is height × width.",
    "A virtual height-0 bar appended at the very end forces every remaining bar on the stack to be popped and priced out.",
  ],
  limitations: ["Assumes non-negative bar heights; a height of 0 effectively ends any rectangle through that position."],
  diagram: `<svg viewBox="0 0 640 210" xmlns="http://www.w3.org/2000/svg" width="100%" style="max-width:640px">
  <text x="10" y="18" font-family="system-ui, sans-serif" font-size="12" fill="var(--text-secondary)">heights = [2, 1, 5, 6, 2, 3] — largest rectangle shaded</text>
  <line x1="30" y1="180" x2="430" y2="180" stroke="var(--border-subtle)" stroke-width="1.5" />
  <rect x="160" y="70" width="120" height="110" fill="var(--accent-green)" fill-opacity="0.18" stroke="var(--accent-green)" stroke-width="2.5" />
  <g stroke="var(--border-subtle)" stroke-width="1.5" fill="var(--bg-panel)">
    <rect x="40" y="136" width="60" height="44" />
    <rect x="100" y="158" width="60" height="22" />
    <rect x="160" y="70" width="60" height="110" />
    <rect x="220" y="48" width="60" height="132" />
    <rect x="280" y="136" width="60" height="44" />
    <rect x="340" y="114" width="60" height="66" />
  </g>
  <g font-family="system-ui, sans-serif" font-size="12" fill="var(--text-primary)" text-anchor="middle">
    <text x="70" y="130">2</text><text x="130" y="152">1</text><text x="190" y="64">5</text>
    <text x="250" y="42">6</text><text x="310" y="130">2</text><text x="370" y="108">3</text>
  </g>
  <g font-family="system-ui, sans-serif" font-size="11" fill="var(--text-muted)" text-anchor="middle">
    <text x="70" y="196">0</text><text x="130" y="196">1</text><text x="190" y="196">2</text>
    <text x="250" y="196">3</text><text x="310" y="196">4</text><text x="370" y="196">5</text>
  </g>
  <text x="460" y="100" font-family="system-ui, sans-serif" font-size="13" fill="var(--accent-green)">max area = 5 × 2</text>
  <text x="460" y="120" font-family="system-ui, sans-serif" font-size="13" fill="var(--accent-green)">= 10 (bars 2-3)</text>
</svg>`,
};
