import type { LearnInfo } from "@/lib/engine/types";

export const subsetsBitwiseLearnInfo: LearnInfo = {
  problemStatement: {
    description:
      "Given an array of up to 5 elements, generate every subset of the array by iterating all bitmasks from 0 to 2^n - 1, where bit i of the mask decides whether the i-th element is included in that subset.",
    constraints: [
      "1 <= array length n <= 5 (kept small so all 2^n subsets stay readable)",
      "0 <= mask <= 2^n - 1",
      "Produces exactly 2^n subsets, including the empty set (mask = 0) and the full array (mask = 2^n - 1)",
    ],
    example: {
      input: "array = [1, 2, 3], mask = 5",
      output: "[1, 3]",
      explanation:
        "5 in binary is 101 — bits 0 and 2 are set, so elements at index 0 (value 1) and index 2 (value 3) are included, while index 1 (value 2) is excluded.",
    },
  },
  whatIsIt:
    "Every subset of an n-element array can be represented by an n-bit number: bit i tells you whether element i is included. Counting from 0 to 2^n - 1 and reading each number's bits walks through every possible subset exactly once.",
  whyUseful:
    "This connects bit manipulation directly to combinatorics — it's a compact, loop-only alternative to recursive subset generation, and a common building block in problems that search over all subsets (power-set enumeration, subset-sum, bitmask DP).",
  howItWorks: [
    "There are exactly 2^n possible subsets of an n-element set (including the empty set and the full set), so every subset can be numbered from 0 to 2^n - 1.",
    "For each mask from 0 to 2^n - 1, check each bit i of the mask: if bit i is 1, element i belongs to this subset; if it's 0, element i is excluded.",
    "The mask's binary representation is literally a yes/no membership list for every element — bit 0 decides element 0, bit 1 decides element 1, and so on.",
    "Iterating masks in increasing order enumerates every subset exactly once, in a fixed, repeatable order — a convenient loop-only substitute for recursive subset generation.",
  ],
  limitations: ["Limited to small n (this demo caps at 5 elements, 32 subsets) since the subset count grows exponentially — 2^n becomes impractical to display well before n reaches 20."],
  diagram: `<svg viewBox="0 0 640 150" xmlns="http://www.w3.org/2000/svg" width="100%" style="max-width:640px">
  <text x="20" y="18" font-family="system-ui, sans-serif" font-size="12" fill="var(--text-secondary)">array = [1, 2, 3], mask = 5 (binary 101) selects elements at index 0 and 2</text>
  <text x="40" y="55" font-family="system-ui, sans-serif" font-size="11" fill="var(--text-muted)" text-anchor="middle">mask bit</text>
  <g font-family="monospace" font-size="13" text-anchor="middle" dominant-baseline="middle">
    <rect x="100" y="40" width="32" height="32" rx="5" fill="var(--accent-green)" fill-opacity="0.15" stroke="var(--accent-green)" stroke-width="2.5" /><text x="116" y="57" fill="var(--text-primary)">1</text>
    <rect x="160" y="40" width="32" height="32" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="176" y="57" fill="var(--text-primary)">0</text>
    <rect x="220" y="40" width="32" height="32" rx="5" fill="var(--accent-green)" fill-opacity="0.15" stroke="var(--accent-green)" stroke-width="2.5" /><text x="236" y="57" fill="var(--text-primary)">1</text>
  </g>
  <g font-size="9" fill="var(--text-muted)" text-anchor="middle">
    <text x="116" y="86">bit 2</text><text x="176" y="86">bit 1</text><text x="236" y="86">bit 0</text>
  </g>
  <text x="40" y="115" font-family="system-ui, sans-serif" font-size="11" fill="var(--text-muted)" text-anchor="middle">array[i]</text>
  <g font-family="monospace" font-size="13" text-anchor="middle" dominant-baseline="middle">
    <rect x="100" y="100" width="32" height="32" rx="5" fill="var(--accent-green)" fill-opacity="0.15" stroke="var(--accent-green)" stroke-width="2.5" /><text x="116" y="117" fill="var(--text-primary)">1</text>
    <rect x="160" y="100" width="32" height="32" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" opacity="0.4" /><text x="176" y="117" fill="var(--text-muted)" opacity="0.6">2</text>
    <rect x="220" y="100" width="32" height="32" rx="5" fill="var(--accent-green)" fill-opacity="0.15" stroke="var(--accent-green)" stroke-width="2.5" /><text x="236" y="117" fill="var(--text-primary)">3</text>
  </g>
  <g font-size="9" fill="var(--text-muted)" text-anchor="middle">
    <text x="116" y="142">index 0</text><text x="176" y="142">index 1</text><text x="236" y="142">index 2</text>
  </g>
  <text x="400" y="55" font-family="system-ui, sans-serif" font-size="13" fill="var(--text-secondary)">subset =</text>
  <text x="490" y="55" font-family="monospace" font-size="15" fill="var(--accent-green)" font-weight="bold">[1, 3]</text>
  <text x="450" y="90" font-family="system-ui, sans-serif" font-size="10" fill="var(--text-muted)" text-anchor="middle">index 1 (value 2) is excluded</text>
</svg>`,
};
