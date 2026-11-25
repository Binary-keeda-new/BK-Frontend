import type { LearnInfo } from "@/lib/engine/types";

export const palindromicPartitioningLearnInfo: LearnInfo = {
  problemStatement: {
    description:
      "Given a string, partition it into the minimum number of contiguous pieces such that every piece reads the same forwards and backwards (is a palindrome), and report the minimum number of cuts needed to do so (one fewer than the number of pieces).",
    constraints: [
      "1 <= s.length <= 8",
      "s consists of printable characters.",
      "A single character is always considered a palindrome on its own.",
      "The answer is the minimum number of cuts, not the number of resulting pieces.",
    ],
    example: {
      input: 's = "aab"',
      output: "1",
      explanation: 'Splitting into "aa" and "b" needs just one cut — both pieces are palindromes, and "aab" itself is not a palindrome, so 0 cuts is impossible.',
    },
  },
  whatIsIt:
    "Given a string, find the minimum number of cuts needed to split it into pieces that are each individually a palindrome (e.g. 'aab' needs 1 cut: 'aa' | 'b').",
  whyUseful:
    "It's a two-layer dynamic programming problem — a palindrome-detection DP feeding into a cut-minimization DP — making it a good example of composing simpler DP subproblems into a harder one.",
  howItWorks: [
    "Phase 1 — base case: every single-character substring s[i..i] is trivially a palindrome, so isPalindrome[i][i] = true for every i.",
    "Phase 1 — fill by increasing length: for each substring s[i..j], it's a palindrome exactly when its outer characters match (s[i] == s[j]) and the inner substring s[i+1..j-1] is also a palindrome (or is short enough — length ≤ 2 — to not need an inner check).",
    "Phase 2: cuts[j] is the fewest cuts needed to palindrome-partition the prefix s[0..j]. If that whole prefix is already a palindrome, cuts[j] = 0; otherwise scan every split point i from 1 to j and, wherever s[i..j] is a palindrome, consider cuts[i-1] + 1 as a candidate, keeping the smallest.",
    "cuts[n-1] — the value for the entire string — is the final answer: the minimum number of cuts needed so every resulting piece is a palindrome.",
  ],
  limitations: ["O(n²) time and space for the palindrome table — fine for short-to-medium strings, but can be memory-intensive for very long ones."],
  diagram: `<svg viewBox="0 0 640 230" xmlns="http://www.w3.org/2000/svg" width="100%" style="max-width:640px">
  <defs>
    <marker id="arrow-palindrome" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M0,0 L10,5 L0,10 z" fill="var(--accent-cyan)" />
    </marker>
  </defs>
  <text x="20" y="16" font-family="system-ui, sans-serif" font-size="12" fill="var(--text-secondary)">s = "aab" — isPalindrome[i][j] (top) feeds into cuts[j] (bottom)</text>
  <text x="168" y="36" font-size="11" fill="var(--text-muted)" text-anchor="middle">0:a</text>
  <text x="208" y="36" font-size="11" fill="var(--text-muted)" text-anchor="middle">1:a</text>
  <text x="248" y="36" font-size="11" fill="var(--text-muted)" text-anchor="middle">2:b</text>
  <text x="128" y="62" font-size="11" fill="var(--text-muted)" text-anchor="end">0:a</text>
  <text x="128" y="100" font-size="11" fill="var(--text-muted)" text-anchor="end">1:a</text>
  <text x="128" y="138" font-size="11" fill="var(--text-muted)" text-anchor="end">2:b</text>
  <!-- row i=0 -->
  <rect x="150" y="44" width="36" height="36" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5"/><text x="168" y="62" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">T</text>
  <rect x="190" y="44" width="36" height="36" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5"/><text x="208" y="62" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">T</text>
  <rect x="230" y="44" width="36" height="36" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5"/><text x="248" y="62" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">F</text>
  <!-- row i=1 -->
  <rect x="190" y="82" width="36" height="36" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5"/><text x="208" y="100" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">T</text>
  <rect x="230" y="82" width="36" height="36" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5"/><text x="248" y="100" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">F</text>
  <!-- row i=2 -->
  <rect x="230" y="120" width="36" height="36" rx="5" stroke="var(--accent-green)" stroke-width="2.5" fill="var(--accent-green)" fill-opacity="0.15"/><text x="248" y="138" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">T</text>
  <text x="330" y="100" font-size="12" fill="var(--text-secondary)">isPalindrome[2][2] = true</text>
  <text x="330" y="120" font-size="12" fill="var(--text-secondary)">("b" is a single char)</text>
  <!-- cuts row -->
  <text x="110" y="196" font-size="11" fill="var(--text-muted)" text-anchor="end">cuts</text>
  <rect x="150" y="178" width="36" height="36" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5"/><text x="168" y="196" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">0</text>
  <rect x="190" y="178" width="36" height="36" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5"/><text x="208" y="196" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">0</text>
  <rect x="230" y="178" width="36" height="36" rx="5" stroke="var(--accent-cyan)" stroke-width="2.5" fill="var(--accent-cyan)" fill-opacity="0.15"/><text x="248" y="196" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">1</text>
  <path d="M226,196 L230,196" fill="none" stroke="var(--accent-cyan)" stroke-width="1.5" marker-end="url(#arrow-palindrome)"/>
  <path d="M248,158 C 248,165 248,170 248,176" fill="none" stroke="var(--accent-green)" stroke-width="1.2" stroke-dasharray="3 2" marker-end="url(#arrow-palindrome)"/>
  <text x="330" y="190" font-size="12" fill="var(--text-secondary)">cuts[2] = cuts[1] + 1 = 1</text>
  <text x="330" y="208" font-size="12" fill="var(--text-secondary)">(split before "b": "aa" | "b")</text>
</svg>`,
};
