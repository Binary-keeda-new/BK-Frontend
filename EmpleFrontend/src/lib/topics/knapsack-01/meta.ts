import type { LearnInfo } from "@/lib/engine/types";

export const knapsackLearnInfo: LearnInfo = {
  problemStatement: {
    description:
      "Given a set of items, each with a weight and a value, and a knapsack with a fixed weight capacity, choose a subset of items that maximizes total value without the total weight exceeding the capacity. Each item may be taken at most once — it can't be split or taken multiple times.",
    constraints: [
      "1 <= number of items <= 6",
      "1 <= weight[i], value[i] <= 1000",
      "1 <= capacity <= 20",
      "Each item is either fully included or fully excluded (0/1 choice, no fractional items).",
    ],
    example: {
      input: "weights = [2, 3, 4, 5], values = [3, 4, 5, 6], capacity = 7",
      output: "9",
      explanation:
        "Taking item 2 (weight 3, value 4) and item 3 (weight 4, value 5) exactly fills the capacity of 7 for a total value of 9 — better than any other combination of these items.",
    },
  },
  whatIsIt:
    "Given items each with a weight and a value, and a knapsack with a maximum weight capacity, choose a subset of items (each either fully taken or left behind — no splitting) that maximizes total value without exceeding the capacity.",
  whyUseful:
    "It's the foundational 'resource allocation under a budget constraint' problem — the same shape shows up in investment selection, cargo loading, and project selection with a limited budget.",
  howItWorks: [
    "dp[i][w] = the best value achievable using only the first i items, with capacity w.",
    "If item i doesn't fit (its weight > w), it must be excluded: dp[i][w] = dp[i-1][w].",
    "If it does fit, take the better of excluding it (dp[i-1][w]) or including it (its value + dp[i-1][w - its weight]).",
    "dp[n][capacity] is the final answer.",
  ],
  limitations: ["This is the 0/1 variant — items can't be split or taken multiple times. The 'fractional knapsack' (items divisible) and 'unbounded knapsack' (unlimited copies) are different problems with different optimal techniques."],
  diagram: `<svg viewBox="0 0 640 230" xmlns="http://www.w3.org/2000/svg" width="100%" style="max-width:640px">
  <defs>
    <marker id="arrow-knapsack" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M0,0 L10,5 L0,10 z" fill="var(--accent-cyan)" />
    </marker>
  </defs>
  <text x="20" y="16" font-family="system-ui, sans-serif" font-size="12" fill="var(--text-secondary)">items (w,v) = (2,3) (3,4) (4,5) — dp[i][w] = best value with capacity w</text>
  <text x="188" y="38" font-size="11" fill="var(--text-muted)" text-anchor="middle">0</text>
  <text x="228" y="38" font-size="11" fill="var(--text-muted)" text-anchor="middle">1</text>
  <text x="268" y="38" font-size="11" fill="var(--text-muted)" text-anchor="middle">2</text>
  <text x="308" y="38" font-size="11" fill="var(--text-muted)" text-anchor="middle">3</text>
  <text x="348" y="38" font-size="11" fill="var(--text-muted)" text-anchor="middle">4</text>
  <text x="388" y="38" font-size="11" fill="var(--text-muted)" text-anchor="middle">5</text>
  <text x="428" y="38" font-size="11" fill="var(--text-muted)" text-anchor="middle">6</text>
  <text x="160" y="68" font-size="11" fill="var(--text-muted)" text-anchor="end">0 items</text>
  <text x="160" y="106" font-size="11" fill="var(--text-muted)" text-anchor="end">item1 (w2,v3)</text>
  <text x="160" y="144" font-size="11" fill="var(--text-muted)" text-anchor="end">item2 (w3,v4)</text>
  <text x="160" y="182" font-size="11" fill="var(--text-muted)" text-anchor="end">item3 (w4,v5)</text>
  <!-- row 0 items -->
  <rect x="170" y="50" width="36" height="36" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5"/><text x="188" y="68" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">0</text>
  <rect x="210" y="50" width="36" height="36" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5"/><text x="228" y="68" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">0</text>
  <rect x="250" y="50" width="36" height="36" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5"/><text x="268" y="68" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">0</text>
  <rect x="290" y="50" width="36" height="36" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5"/><text x="308" y="68" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">0</text>
  <rect x="330" y="50" width="36" height="36" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5"/><text x="348" y="68" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">0</text>
  <rect x="370" y="50" width="36" height="36" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5"/><text x="388" y="68" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">0</text>
  <rect x="410" y="50" width="36" height="36" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5"/><text x="428" y="68" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">0</text>
  <!-- row item1 -->
  <rect x="170" y="88" width="36" height="36" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5"/><text x="188" y="106" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">0</text>
  <rect x="210" y="88" width="36" height="36" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5"/><text x="228" y="106" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">0</text>
  <rect x="250" y="88" width="36" height="36" rx="5" stroke="var(--accent-cyan)" stroke-width="1.5" fill="var(--bg-panel)"/><text x="268" y="106" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">3</text>
  <rect x="290" y="88" width="36" height="36" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5"/><text x="308" y="106" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">3</text>
  <rect x="330" y="88" width="36" height="36" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5"/><text x="348" y="106" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">3</text>
  <rect x="370" y="88" width="36" height="36" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5"/><text x="388" y="106" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">3</text>
  <rect x="410" y="88" width="36" height="36" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5"/><text x="428" y="106" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">3</text>
  <!-- row item2 -->
  <rect x="170" y="126" width="36" height="36" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5"/><text x="188" y="144" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">0</text>
  <rect x="210" y="126" width="36" height="36" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5"/><text x="228" y="144" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">0</text>
  <rect x="250" y="126" width="36" height="36" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5"/><text x="268" y="144" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">3</text>
  <rect x="290" y="126" width="36" height="36" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5"/><text x="308" y="144" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">4</text>
  <rect x="330" y="126" width="36" height="36" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5"/><text x="348" y="144" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">4</text>
  <rect x="370" y="126" width="36" height="36" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5"/><text x="388" y="144" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">7</text>
  <rect x="410" y="126" width="36" height="36" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5"/><text x="428" y="144" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">7</text>
  <!-- row item3 -->
  <rect x="170" y="164" width="36" height="36" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5"/><text x="188" y="182" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">0</text>
  <rect x="210" y="164" width="36" height="36" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5"/><text x="228" y="182" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">0</text>
  <rect x="250" y="164" width="36" height="36" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5"/><text x="268" y="182" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">3</text>
  <rect x="290" y="164" width="36" height="36" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5"/><text x="308" y="182" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">4</text>
  <rect x="330" y="164" width="36" height="36" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5"/><text x="348" y="182" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">5</text>
  <rect x="370" y="164" width="36" height="36" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5"/><text x="388" y="182" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">7</text>
  <rect x="410" y="164" width="36" height="36" rx="5" stroke="var(--accent-cyan)" stroke-width="2.5" fill="var(--accent-cyan)" fill-opacity="0.15"/><text x="428" y="182" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">8</text>
  <path d="M268,124 C 280,150 390,160 410,172" fill="none" stroke="var(--accent-cyan)" stroke-width="1.5" marker-end="url(#arrow-knapsack)"/>
  <text x="170" y="212" font-size="12" fill="var(--text-secondary)">dp[3][6] = dp[2][2] + value(item3) = 3 + 5 = 8 (include item3)</text>
</svg>`,
};
