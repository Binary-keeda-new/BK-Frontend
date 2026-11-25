import type { LearnInfo } from "@/lib/engine/types";

export const editDistanceLearnInfo: LearnInfo = {
  problemStatement: {
    description:
      "Given two strings, find the minimum number of single-character insertions, deletions, or substitutions required to transform the first string into the second.",
    constraints: [
      "1 <= s1.length <= 8",
      "1 <= s2.length <= 8",
      "Both strings consist of printable characters.",
      "Each of insert, delete, and substitute costs exactly 1 operation.",
    ],
    example: {
      input: 's1 = "horse", s2 = "ros"',
      output: "3",
      explanation: '"horse" → "rorse" (replace \'h\' with \'r\') → "rose" (delete \'r\') → "ros" (delete \'e\') — three edits, and no shorter sequence works.',
    },
  },
  whatIsIt:
    "Edit distance (Levenshtein distance) is the minimum number of single-character insertions, deletions, or replacements needed to transform one string into another.",
  whyUseful:
    "It powers spell-checkers ('did you mean...'), DNA sequence alignment, and fuzzy string matching/autocorrect.",
  howItWorks: [
    "dp[i][j] = edit distance between the first i characters of s1 and the first j characters of s2.",
    "Base cases: turning an empty string into a j-length string takes j inserts (dp[0][j] = j), and vice versa for deletes (dp[i][0] = i).",
    "If the current characters match, no edit is needed: dp[i][j] = dp[i-1][j-1].",
    "Otherwise, take the cheapest of three options plus one edit: delete (dp[i-1][j]), insert (dp[i][j-1]), or replace (dp[i-1][j-1]).",
  ],
  limitations: ["Assumes all three operations (insert, delete, replace) cost 1 — weighted variants (e.g. a cheaper or more expensive replace) need a modified recurrence."],
  diagram: `<svg viewBox="0 0 640 280" xmlns="http://www.w3.org/2000/svg" width="100%" style="max-width:640px">
  <defs>
    <marker id="arrow-editdistance" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M0,0 L10,5 L0,10 z" fill="var(--accent-cyan)" />
    </marker>
  </defs>
  <text x="20" y="18" font-family="system-ui, sans-serif" font-size="12" fill="var(--text-secondary)">s1 = "horse", s2 = "ros" — dp[i][j] = edits to turn s1[0..i) into s2[0..j)</text>
  <text x="168" y="38" font-size="11" fill="var(--text-muted)" text-anchor="middle">""</text>
  <text x="208" y="38" font-size="11" fill="var(--text-muted)" text-anchor="middle">r</text>
  <text x="248" y="38" font-size="11" fill="var(--text-muted)" text-anchor="middle">o</text>
  <text x="288" y="38" font-size="11" fill="var(--text-muted)" text-anchor="middle">s</text>
  <text x="128" y="68" font-size="11" fill="var(--text-muted)" text-anchor="end">""</text>
  <text x="128" y="106" font-size="11" fill="var(--text-muted)" text-anchor="end">h</text>
  <text x="128" y="144" font-size="11" fill="var(--text-muted)" text-anchor="end">o</text>
  <text x="128" y="182" font-size="11" fill="var(--text-muted)" text-anchor="end">r</text>
  <text x="128" y="220" font-size="11" fill="var(--text-muted)" text-anchor="end">s</text>
  <text x="128" y="258" font-size="11" fill="var(--text-muted)" text-anchor="end">e</text>
  <!-- row "" -->
  <rect x="150" y="50" width="36" height="36" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5"/><text x="168" y="68" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">0</text>
  <rect x="190" y="50" width="36" height="36" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5"/><text x="208" y="68" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">1</text>
  <rect x="230" y="50" width="36" height="36" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5"/><text x="248" y="68" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">2</text>
  <rect x="270" y="50" width="36" height="36" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5"/><text x="288" y="68" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">3</text>
  <!-- row h -->
  <rect x="150" y="88" width="36" height="36" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5"/><text x="168" y="106" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">1</text>
  <rect x="190" y="88" width="36" height="36" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5"/><text x="208" y="106" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">1</text>
  <rect x="230" y="88" width="36" height="36" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5"/><text x="248" y="106" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">2</text>
  <rect x="270" y="88" width="36" height="36" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5"/><text x="288" y="106" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">3</text>
  <!-- row o -->
  <rect x="150" y="126" width="36" height="36" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5"/><text x="168" y="144" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">2</text>
  <rect x="190" y="126" width="36" height="36" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5"/><text x="208" y="144" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">2</text>
  <rect x="230" y="126" width="36" height="36" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5"/><text x="248" y="144" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">1</text>
  <rect x="270" y="126" width="36" height="36" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5"/><text x="288" y="144" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">2</text>
  <!-- row r -->
  <rect x="150" y="164" width="36" height="36" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5"/><text x="168" y="182" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">3</text>
  <rect x="190" y="164" width="36" height="36" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5"/><text x="208" y="182" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">2</text>
  <rect x="230" y="164" width="36" height="36" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5"/><text x="248" y="182" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">2</text>
  <rect x="270" y="164" width="36" height="36" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5"/><text x="288" y="182" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">2</text>
  <!-- row s -->
  <rect x="150" y="202" width="36" height="36" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5"/><text x="168" y="220" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">4</text>
  <rect x="190" y="202" width="36" height="36" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5"/><text x="208" y="220" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">3</text>
  <rect x="230" y="202" width="36" height="36" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5"/><text x="248" y="220" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">3</text>
  <rect x="270" y="202" width="36" height="36" rx="5" stroke="var(--accent-cyan)" stroke-width="1.5" fill="var(--bg-panel)"/><text x="288" y="220" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">2</text>
  <!-- row e -->
  <rect x="150" y="240" width="36" height="36" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5"/><text x="168" y="258" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">5</text>
  <rect x="190" y="240" width="36" height="36" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5"/><text x="208" y="258" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">4</text>
  <rect x="230" y="240" width="36" height="36" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5"/><text x="248" y="258" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">4</text>
  <rect x="270" y="240" width="36" height="36" rx="5" stroke="var(--accent-cyan)" stroke-width="2.5" fill="var(--accent-cyan)" fill-opacity="0.15"/><text x="288" y="258" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">3</text>
  <path d="M306,218 C 330,230 330,248 306,262" fill="none" stroke="var(--accent-cyan)" stroke-width="1.5" marker-end="url(#arrow-editdistance)"/>
  <text x="400" y="216" font-size="12" fill="var(--text-secondary)">s1[4]='e' ≠ s2[2]='s'</text>
  <text x="400" y="236" font-size="12" fill="var(--text-secondary)">cheapest: delete 'e'</text>
  <text x="400" y="256" font-size="12" fill="var(--text-secondary)">dp[5][3] = dp[4][3] + 1 = 3</text>
</svg>`,
};
