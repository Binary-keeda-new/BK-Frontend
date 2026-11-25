import type { LearnInfo } from "@/lib/engine/types";

export const rightmostSetBitLearnInfo: LearnInfo = {
  problemStatement: {
    description:
      "Given an integer n shown in an 8-bit two's complement view, isolate its lowest (rightmost) set bit — the smallest power of two that divides n — using the single expression n & (-n), with no explicit loop over bit positions.",
    constraints: [
      "0 <= n <= 255 (fits within 8 bits)",
      "n = 0 has no set bits, so the result is defined as 0",
      "Negation uses 8-bit two's complement: -n = (256 - n) & 0xFF",
    ],
    example: {
      input: "n = 12",
      output: "4",
      explanation:
        "12 is 00001100 and -12 in 8-bit two's complement is 244 (11110100); 12 & 244 = 4 (00000100), isolating the rightmost set bit at position 2.",
    },
  },
  whatIsIt:
    "The 'rightmost set bit' trick isolates the lowest 1-bit of a number using the expression n & (-n), turning every other bit to 0.",
  whyUseful:
    "It's a building block for other bit tricks (like Binary Indexed Trees / Fenwick trees) and for checking or clearing the lowest set bit without a loop.",
  howItWorks: [
    "Computers represent negative numbers using two's complement: invert every bit, then add 1.",
    "Inverting flips every bit below the original rightmost set bit from 0 to 1, and flips the set bit itself to 0.",
    "Adding 1 carries through those flipped 1s, flipping them back to 0, and stops exactly at the position of the original rightmost set bit — turning it back to 1.",
    "ANDing n with -n keeps only the one position where both agree: the rightmost set bit.",
  ],
  limitations: ["This visualization constrains the two's complement view to 8 bits for readability; the same math works at any bit width."],
  diagram: `<svg viewBox="0 0 640 190" xmlns="http://www.w3.org/2000/svg" width="100%" style="max-width:640px">
  <text x="20" y="18" font-family="system-ui, sans-serif" font-size="12" fill="var(--text-secondary)">n = 12 (00001100): n &amp; (-n) isolates the rightmost set bit at position 2</text>
  <text x="10" y="42" font-family="system-ui, sans-serif" font-size="11" fill="var(--text-muted)">n = 12</text>
  <text x="10" y="92" font-family="system-ui, sans-serif" font-size="11" fill="var(--text-muted)">-n = 244</text>
  <text x="10" y="142" font-family="system-ui, sans-serif" font-size="11" fill="var(--text-muted)">n &amp; -n</text>
  <g font-family="monospace" font-size="13" text-anchor="middle" dominant-baseline="middle">
    <rect x="70" y="26" width="30" height="30" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="85" y="42" fill="var(--text-primary)">0</text>
    <rect x="104" y="26" width="30" height="30" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="119" y="42" fill="var(--text-primary)">0</text>
    <rect x="138" y="26" width="30" height="30" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="153" y="42" fill="var(--text-primary)">0</text>
    <rect x="172" y="26" width="30" height="30" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="187" y="42" fill="var(--text-primary)">0</text>
    <rect x="206" y="26" width="30" height="30" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="221" y="42" fill="var(--text-primary)">1</text>
    <rect x="240" y="26" width="30" height="30" rx="5" fill="var(--accent-yellow)" fill-opacity="0.15" stroke="var(--accent-yellow)" stroke-width="2.5" /><text x="255" y="42" fill="var(--text-primary)">1</text>
    <rect x="274" y="26" width="30" height="30" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="289" y="42" fill="var(--text-primary)">0</text>
    <rect x="308" y="26" width="30" height="30" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="323" y="42" fill="var(--text-primary)">0</text>
    <rect x="70" y="76" width="30" height="30" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="85" y="92" fill="var(--text-primary)">1</text>
    <rect x="104" y="76" width="30" height="30" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="119" y="92" fill="var(--text-primary)">1</text>
    <rect x="138" y="76" width="30" height="30" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="153" y="92" fill="var(--text-primary)">1</text>
    <rect x="172" y="76" width="30" height="30" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="187" y="92" fill="var(--text-primary)">1</text>
    <rect x="206" y="76" width="30" height="30" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="221" y="92" fill="var(--text-primary)">0</text>
    <rect x="240" y="76" width="30" height="30" rx="5" fill="var(--accent-yellow)" fill-opacity="0.15" stroke="var(--accent-yellow)" stroke-width="2.5" /><text x="255" y="92" fill="var(--text-primary)">1</text>
    <rect x="274" y="76" width="30" height="30" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="289" y="92" fill="var(--text-primary)">0</text>
    <rect x="308" y="76" width="30" height="30" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="323" y="92" fill="var(--text-primary)">0</text>
    <rect x="70" y="126" width="30" height="30" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="85" y="142" fill="var(--text-primary)">0</text>
    <rect x="104" y="126" width="30" height="30" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="119" y="142" fill="var(--text-primary)">0</text>
    <rect x="138" y="126" width="30" height="30" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="153" y="142" fill="var(--text-primary)">0</text>
    <rect x="172" y="126" width="30" height="30" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="187" y="142" fill="var(--text-primary)">0</text>
    <rect x="206" y="126" width="30" height="30" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="221" y="142" fill="var(--text-primary)">0</text>
    <rect x="240" y="126" width="30" height="30" rx="5" fill="var(--accent-cyan)" fill-opacity="0.15" stroke="var(--accent-cyan)" stroke-width="2.5" /><text x="255" y="142" fill="var(--text-primary)">1</text>
    <rect x="274" y="126" width="30" height="30" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="289" y="142" fill="var(--text-primary)">0</text>
    <rect x="308" y="126" width="30" height="30" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="323" y="142" fill="var(--text-primary)">0</text>
  </g>
  <g font-size="9" fill="var(--text-muted)" text-anchor="middle">
    <text x="85" y="166">7</text><text x="119" y="166">6</text><text x="153" y="166">5</text><text x="187" y="166">4</text>
    <text x="221" y="166">3</text><text x="255" y="166">2</text><text x="289" y="166">1</text><text x="323" y="166">0</text>
  </g>
  <text x="420" y="92" font-family="system-ui, sans-serif" font-size="12" fill="var(--text-secondary)">result = 4</text>
  <text x="420" y="112" font-family="system-ui, sans-serif" font-size="10" fill="var(--text-muted)">(00000100)</text>
</svg>`,
};
