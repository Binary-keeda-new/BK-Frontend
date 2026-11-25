import type { LearnInfo } from "@/lib/engine/types";

export const lcsLearnInfo: LearnInfo = {
  problemStatement: {
    description:
      "Given two strings, find the length of their longest common subsequence — the longest sequence of characters that appears in both strings in the same relative order, though not necessarily contiguously (unlike a substring).",
    constraints: [
      "1 <= s1.length <= 8",
      "1 <= s2.length <= 8",
      "Both strings consist of printable characters.",
      "Only the LCS length is required, though the actual subsequence can be recovered by backtracking the table.",
    ],
    example: {
      input: 's1 = "abcde", s2 = "ace"',
      output: "3",
      explanation: '"ace" is a subsequence of both strings (keeping each character\'s relative order) and is the longest such sequence.',
    },
  },
  whatIsIt:
    "The Longest Common Subsequence (LCS) is the longest sequence of characters that appears in both strings in the same relative order — but not necessarily contiguously (unlike a substring).",
  whyUseful:
    "LCS underlies diff tools (what changed between two file versions), DNA sequence comparison, and version-control merge algorithms.",
  howItWorks: [
    "Optimal substructure + overlapping subproblems make this a DP problem: dp[i][j] = LCS length of the first i characters of s1 and first j characters of s2.",
    "If s1[i-1] == s2[j-1], that matching character extends the LCS: dp[i][j] = dp[i-1][j-1] + 1.",
    "Otherwise, the LCS so far is the better of ignoring one character from either string: dp[i][j] = max(dp[i-1][j], dp[i][j-1]).",
    "dp[m][n] holds the final answer. The actual subsequence (not just its length) can be recovered by backtracking through the table.",
  ],
  limitations: ["O(m×n) time and space — for very long strings, this can be reduced to O(min(m,n)) space, but at the cost of being unable to backtrack the actual subsequence without extra work."],
  diagram: `<svg viewBox="0 0 640 280" xmlns="http://www.w3.org/2000/svg" width="100%" style="max-width:640px">
  <defs>
    <marker id="arrow-lcs" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M0,0 L10,5 L0,10 z" fill="var(--accent-cyan)" />
    </marker>
  </defs>
  <text x="20" y="18" font-family="system-ui, sans-serif" font-size="12" fill="var(--text-secondary)">s1 = "abcde", s2 = "ace" — dp[i][j] = LCS length so far</text>
  <text x="168" y="34" font-size="11" fill="var(--text-muted)" text-anchor="middle">""</text>
  <text x="208" y="34" font-size="11" fill="var(--text-muted)" text-anchor="middle">a</text>
  <text x="248" y="34" font-size="11" fill="var(--text-muted)" text-anchor="middle">c</text>
  <text x="288" y="34" font-size="11" fill="var(--text-muted)" text-anchor="middle">e</text>
  <text x="128" y="64" font-size="11" fill="var(--text-muted)" text-anchor="end">""</text>
  <text x="128" y="102" font-size="11" fill="var(--text-muted)" text-anchor="end">a</text>
  <text x="128" y="140" font-size="11" fill="var(--text-muted)" text-anchor="end">b</text>
  <text x="128" y="178" font-size="11" fill="var(--text-muted)" text-anchor="end">c</text>
  <text x="128" y="216" font-size="11" fill="var(--text-muted)" text-anchor="end">d</text>
  <text x="128" y="254" font-size="11" fill="var(--text-muted)" text-anchor="end">e</text>
  <!-- row "" -->
  <rect x="150" y="46" width="36" height="36" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5"/><text x="168" y="64" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">0</text>
  <rect x="190" y="46" width="36" height="36" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5"/><text x="208" y="64" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">0</text>
  <rect x="230" y="46" width="36" height="36" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5"/><text x="248" y="64" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">0</text>
  <rect x="270" y="46" width="36" height="36" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5"/><text x="288" y="64" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">0</text>
  <!-- row a -->
  <rect x="150" y="84" width="36" height="36" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5"/><text x="168" y="102" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">0</text>
  <rect x="190" y="84" width="36" height="36" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5"/><text x="208" y="102" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">1</text>
  <rect x="230" y="84" width="36" height="36" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5"/><text x="248" y="102" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">1</text>
  <rect x="270" y="84" width="36" height="36" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5"/><text x="288" y="102" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">1</text>
  <!-- row b -->
  <rect x="150" y="122" width="36" height="36" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5"/><text x="168" y="140" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">0</text>
  <rect x="190" y="122" width="36" height="36" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5"/><text x="208" y="140" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">1</text>
  <rect x="230" y="122" width="36" height="36" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5"/><text x="248" y="140" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">1</text>
  <rect x="270" y="122" width="36" height="36" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5"/><text x="288" y="140" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">1</text>
  <!-- row c -->
  <rect x="150" y="160" width="36" height="36" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5"/><text x="168" y="178" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">0</text>
  <rect x="190" y="160" width="36" height="36" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5"/><text x="208" y="178" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">1</text>
  <rect x="230" y="160" width="36" height="36" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5"/><text x="248" y="178" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">2</text>
  <rect x="270" y="160" width="36" height="36" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5"/><text x="288" y="178" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">2</text>
  <!-- row d -->
  <rect x="150" y="198" width="36" height="36" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5"/><text x="168" y="216" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">0</text>
  <rect x="190" y="198" width="36" height="36" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5"/><text x="208" y="216" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">1</text>
  <rect x="230" y="198" width="36" height="36" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5"/><text x="248" y="216" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">2</text>
  <rect x="270" y="198" width="36" height="36" rx="5" stroke="var(--accent-cyan)" stroke-width="1.5" fill="var(--bg-panel)"/><text x="288" y="216" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">2</text>
  <!-- row e -->
  <rect x="150" y="236" width="36" height="36" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5"/><text x="168" y="254" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">0</text>
  <rect x="190" y="236" width="36" height="36" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5"/><text x="208" y="254" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">1</text>
  <rect x="230" y="236" width="36" height="36" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5"/><text x="248" y="254" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">2</text>
  <rect x="270" y="236" width="36" height="36" rx="5" stroke="var(--accent-cyan)" stroke-width="2.5" fill="var(--accent-cyan)" fill-opacity="0.15"/><text x="288" y="254" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">3</text>
  <path d="M248,234 C 260,250 270,250 282,240" fill="none" stroke="var(--accent-cyan)" stroke-width="1.5" marker-end="url(#arrow-lcs)"/>
  <text x="400" y="216" font-size="12" fill="var(--text-secondary)">s1[4]='e' = s2[2]='e' → match</text>
  <text x="400" y="236" font-size="12" fill="var(--text-secondary)">dp[5][3] = dp[4][2] + 1 = 3</text>
</svg>`,
};
