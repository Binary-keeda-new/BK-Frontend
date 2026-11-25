import type { LearnInfo } from "@/lib/engine/types";

export const stockSpanLearnInfo: LearnInfo = {
  problemStatement: {
    description:
      "Given the daily closing prices of a stock in chronological order, compute the 'span' of each day: the number of consecutive days ending at and including that day whose price was less than or equal to today's price.",
    constraints: [
      "1 <= number of days <= 10 (the visualizer caps input at 10 prices so the stack stays readable).",
      "Each price is a non-negative number, given as a comma-separated list.",
      "Spans are computed in one left-to-right pass over the full, already-known price history — not a live/streaming feed.",
      "Day 0's span is always 1 (no earlier day to compare against).",
    ],
    example: {
      input: "prices = [100, 80, 60, 70, 60, 75, 85]",
      output: "spans = [1, 1, 1, 2, 1, 4, 6]",
      explanation: "On day 6 (price 85), the stack pops day 5 (75) and day 1 (80) since both are ≤ 85, stopping at day 0 (100); the span is 6 - 0 = 6.",
    },
  },
  whatIsIt:
    "For each day's stock price, the span is how many consecutive days up to and including today had a price less than or equal to today's — a measure of 'how long has the price been this good'.",
  whyUseful:
    "A brute-force solution re-scans backward for every day (O(n²)). A monotonic stack of day indices answers each day in amortized O(1), because every index is pushed and popped from the stack at most once across the whole run.",
  howItWorks: [
    "Keep a stack of day indices whose prices are, from bottom to top, decreasing.",
    "For today's price, pop every index whose price is ≤ today's — those days are 'dominated' and no longer block the span.",
    "The span is today's index minus the index now on top of the stack (or the full count so far, if the stack emptied).",
    "Push today's index and move on.",
  ],
  limitations: ["Assumes a single pass over known historical prices — doesn't handle streaming/real-time updates to past prices."],
  diagram: `<svg viewBox="0 0 640 220" xmlns="http://www.w3.org/2000/svg" width="100%" style="max-width:640px">
  <text x="10" y="18" font-family="system-ui, sans-serif" font-size="12" fill="var(--text-secondary)">prices = [100, 80, 60, 70, 60, 75, 85] — span at day 6</text>
  <line x1="20" y1="175" x2="420" y2="175" stroke="var(--border-subtle)" stroke-width="1.5" />
  <g stroke="var(--border-subtle)" stroke-width="1.5">
    <rect x="30" y="95" width="40" height="80" fill="var(--accent-cyan)" fill-opacity="0.15" stroke="var(--accent-cyan)" stroke-width="2.5" />
    <rect x="85" y="111" width="40" height="64" fill="var(--bg-panel)" />
    <rect x="140" y="127" width="40" height="48" fill="var(--bg-panel)" />
    <rect x="195" y="119" width="40" height="56" fill="var(--bg-panel)" />
    <rect x="250" y="127" width="40" height="48" fill="var(--bg-panel)" />
    <rect x="305" y="115" width="40" height="60" fill="var(--bg-panel)" />
    <rect x="360" y="107" width="40" height="68" fill="var(--accent-cyan)" fill-opacity="0.15" stroke="var(--accent-cyan)" stroke-width="2.5" />
  </g>
  <g font-family="system-ui, sans-serif" font-size="11" fill="var(--text-primary)" text-anchor="middle">
    <text x="50" y="90">100</text><text x="105" y="106">80</text><text x="160" y="122">60</text><text x="215" y="114">70</text>
    <text x="270" y="122">60</text><text x="325" y="110">75</text><text x="380" y="102">85</text>
  </g>
  <g font-family="system-ui, sans-serif" font-size="11" fill="var(--text-muted)" text-anchor="middle">
    <text x="50" y="190">day 0</text><text x="105" y="190">day 1</text><text x="160" y="190">day 2</text><text x="215" y="190">day 3</text>
    <text x="270" y="190">day 4</text><text x="325" y="190">day 5</text><text x="380" y="190">day 6</text>
  </g>
  <text x="105" y="202" font-family="system-ui, sans-serif" font-size="10" fill="var(--accent-red)" text-anchor="middle">popped</text>
  <text x="325" y="202" font-family="system-ui, sans-serif" font-size="10" fill="var(--accent-red)" text-anchor="middle">popped</text>
  <line x1="30" y1="60" x2="400" y2="60" stroke="var(--accent-cyan)" stroke-width="1.5" />
  <line x1="30" y1="52" x2="30" y2="68" stroke="var(--accent-cyan)" stroke-width="1.5" />
  <line x1="400" y1="52" x2="400" y2="68" stroke="var(--accent-cyan)" stroke-width="1.5" />
  <text x="215" y="46" font-family="system-ui, sans-serif" font-size="12" fill="var(--accent-cyan)" text-anchor="middle">span(day 6) = 6 - 0 = 6</text>
  <text x="520" y="100" font-family="system-ui, sans-serif" font-size="12" fill="var(--text-secondary)">Stack after day 6:</text>
  <text x="520" y="120" font-family="system-ui, sans-serif" font-size="12" fill="var(--text-secondary)">[day 0 (100), day 6 (85)]</text>
  <text x="520" y="144" font-family="system-ui, sans-serif" font-size="11" fill="var(--text-muted)">days 1 and 5 were popped —</text>
  <text x="520" y="160" font-family="system-ui, sans-serif" font-size="11" fill="var(--text-muted)">their prices (80, 75) ≤ 85</text>
</svg>`,
};
