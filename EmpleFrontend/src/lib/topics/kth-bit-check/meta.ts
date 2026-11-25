import type { LearnInfo } from "@/lib/engine/types";

export const kthBitCheckLearnInfo: LearnInfo = {
  problemStatement: {
    description:
      "Given an integer n and a 0-indexed bit position k (counting from the least significant bit), determine whether the k-th bit of n is 1 (set) or 0 (not set).",
    constraints: ["0 <= n <= 255 (fits within 8 bits)", "0 <= k <= 7", "Bit position 0 refers to the least significant (rightmost) bit"],
    example: {
      input: "n = 10, k = 1",
      output: "true (bit is set)",
      explanation: "10 is 00001010; 10 >> 1 = 5 (00000101), and 5 & 1 = 1, so bit 1 of 10 is set.",
    },
  },
  whatIsIt:
    "Checking the kth bit means determining whether a specific bit position in a number's binary representation is 0 or 1, counting from the rightmost bit as position 0.",
  whyUseful:
    "This is the most basic bit-reading operation — used for flags, permission bits, and as a building block for every other bit-manipulation technique.",
  howItWorks: [
    "Right-shift the number by k positions: n >> k moves bit k into the rightmost position, discarding every bit that was below it.",
    "Mask with 1: (n >> k) & 1 clears every bit except the rightmost one, leaving exactly the value of the bit you wanted to check — either 0 or 1.",
    "Because shifting and masking are each a single constant-time CPU operation, checking any bit takes O(1) regardless of how large n or k is.",
    "This same `(n >> k) & 1` pattern underlies the Set, Clear, and Toggle bit operations elsewhere in this app — checking just reads the result without modifying n.",
  ],
  limitations: ["This demo checks bit positions 0-7 within an 8-bit view; the same formula works at any bit width."],
  diagram: `<svg viewBox="0 0 640 150" xmlns="http://www.w3.org/2000/svg" width="100%" style="max-width:640px">
  <text x="20" y="18" font-family="system-ui, sans-serif" font-size="12" fill="var(--text-secondary)">n = 10 (00001010), k = 1: (10 &gt;&gt; 1) &amp; 1 = 1, so bit 1 is set</text>
  <g font-family="monospace" font-size="13" text-anchor="middle" dominant-baseline="middle">
    <rect x="20" y="40" width="32" height="32" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="36" y="57" fill="var(--text-primary)">0</text>
    <rect x="58" y="40" width="32" height="32" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="74" y="57" fill="var(--text-primary)">0</text>
    <rect x="96" y="40" width="32" height="32" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="112" y="57" fill="var(--text-primary)">0</text>
    <rect x="134" y="40" width="32" height="32" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="150" y="57" fill="var(--text-primary)">0</text>
    <rect x="172" y="40" width="32" height="32" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="188" y="57" fill="var(--text-primary)">1</text>
    <rect x="210" y="40" width="32" height="32" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="226" y="57" fill="var(--text-primary)">0</text>
    <rect x="248" y="40" width="32" height="32" rx="5" fill="var(--accent-cyan)" fill-opacity="0.15" stroke="var(--accent-cyan)" stroke-width="2.5" /><text x="264" y="57" fill="var(--text-primary)">1</text>
    <rect x="286" y="40" width="32" height="32" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="302" y="57" fill="var(--text-primary)">0</text>
  </g>
  <g font-size="9" fill="var(--text-muted)" text-anchor="middle">
    <text x="36" y="86">7</text><text x="74" y="86">6</text><text x="112" y="86">5</text><text x="150" y="86">4</text>
    <text x="188" y="86">3</text><text x="226" y="86">2</text><text x="264" y="86">1</text><text x="302" y="86">0</text>
  </g>
  <text x="264" y="110" font-family="system-ui, sans-serif" font-size="10" fill="var(--accent-cyan)" text-anchor="middle">k = 1 (highlighted)</text>
  <text x="420" y="55" font-family="system-ui, sans-serif" font-size="13" fill="var(--text-secondary)">bit 1 is</text>
  <text x="500" y="55" font-family="monospace" font-size="15" fill="var(--accent-cyan)" font-weight="bold">SET (1)</text>
</svg>`,
};
