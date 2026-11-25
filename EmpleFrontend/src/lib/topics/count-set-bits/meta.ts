import type { LearnInfo } from "@/lib/engine/types";

export const countSetBitsLearnInfo: LearnInfo = {
  problemStatement: {
    description:
      "Given a non-negative integer n represented in an 8-bit window, count how many bits in its binary representation are equal to 1 (its population count / Hamming weight). Two correct algorithms are provided: a naive bit-by-bit scan, and Brian Kernighan's bit-clearing trick.",
    constraints: ["0 <= n <= 255 (fits within 8 bits)", "The naive approach always inspects exactly 8 bit positions", "Kernighan's approach runs exactly once per set bit in n"],
    example: {
      input: "n = 13",
      output: "3",
      explanation: "13 in binary is 00001101, which has three 1s — at bit positions 0, 2, and 3.",
    },
  },
  whatIsIt:
    "Counting set bits (the 'population count' or 'Hamming weight') means counting how many bits equal 1 in a number's binary representation.",
  whyUseful:
    "It shows up in error-correcting codes, cryptography, and competitive programming, and is a good first example of how two correct algorithms for the same problem can have very different running times.",
  howItWorks: [
    "Naive approach: shift the number right by each bit position from 7 down to 0 and mask with 1, checking all 8 bits every time — always O(bits), regardless of how many are actually set.",
    "Brian Kernighan's algorithm: n - 1 flips the lowest set bit of n to 0 and flips every bit below it to 1, so n & (n - 1) keeps only the bits that still agree, which clears just the lowest set bit.",
    "Looping `n = n & (n - 1)` until n becomes 0 takes exactly as many iterations as there are set bits — O(set bits), which is often much faster than the naive scan for sparse numbers.",
    "Both approaches return the same count; they only differ in how many iterations they need to reach it.",
  ],
  limitations: ["This demo uses an 8-bit window for readability; real code typically targets a fixed width like 32 or 64 bits, or uses a dedicated CPU instruction (popcount) where available."],
  diagram: `<svg viewBox="0 0 640 150" xmlns="http://www.w3.org/2000/svg" width="100%" style="max-width:640px">
  <text x="20" y="18" font-family="system-ui, sans-serif" font-size="12" fill="var(--text-secondary)">n = 13 (00001101) has 3 set bits — at positions 3, 2, and 0</text>
  <g font-family="monospace" font-size="13" text-anchor="middle" dominant-baseline="middle">
    <rect x="20" y="40" width="32" height="32" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="36" y="57" fill="var(--text-primary)">0</text>
    <rect x="58" y="40" width="32" height="32" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="74" y="57" fill="var(--text-primary)">0</text>
    <rect x="96" y="40" width="32" height="32" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="112" y="57" fill="var(--text-primary)">0</text>
    <rect x="134" y="40" width="32" height="32" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="150" y="57" fill="var(--text-primary)">0</text>
    <rect x="172" y="40" width="32" height="32" rx="5" fill="var(--accent-cyan)" fill-opacity="0.15" stroke="var(--accent-cyan)" stroke-width="2.5" /><text x="188" y="57" fill="var(--text-primary)">1</text>
    <rect x="210" y="40" width="32" height="32" rx="5" fill="var(--accent-cyan)" fill-opacity="0.15" stroke="var(--accent-cyan)" stroke-width="2.5" /><text x="226" y="57" fill="var(--text-primary)">1</text>
    <rect x="248" y="40" width="32" height="32" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="264" y="57" fill="var(--text-primary)">0</text>
    <rect x="286" y="40" width="32" height="32" rx="5" fill="var(--accent-cyan)" fill-opacity="0.15" stroke="var(--accent-cyan)" stroke-width="2.5" /><text x="302" y="57" fill="var(--text-primary)">1</text>
  </g>
  <g font-size="9" fill="var(--text-muted)" text-anchor="middle">
    <text x="36" y="86">7</text><text x="74" y="86">6</text><text x="112" y="86">5</text><text x="150" y="86">4</text>
    <text x="188" y="86">3</text><text x="226" y="86">2</text><text x="264" y="86">1</text><text x="302" y="86">0</text>
  </g>
  <text x="400" y="55" font-family="system-ui, sans-serif" font-size="13" fill="var(--text-secondary)">count = </text>
  <text x="462" y="55" font-family="monospace" font-size="16" fill="var(--accent-cyan)" font-weight="bold">3</text>
  <text x="160" y="115" font-family="system-ui, sans-serif" font-size="11" fill="var(--text-muted)" text-anchor="middle">highlighted boxes = the 3 bits equal to 1</text>
</svg>`,
};
