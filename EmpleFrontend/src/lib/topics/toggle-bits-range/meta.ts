import type { LearnInfo } from "@/lib/engine/types";

export const toggleBitsLearnInfo: LearnInfo = {
  problemStatement: {
    description:
      "Given an integer n and an inclusive bit range [l, r] (0-indexed from the least significant bit), flip every bit of n between positions l and r — 0 becomes 1 and 1 becomes 0 — while leaving every bit outside that range unchanged.",
    constraints: ["0 <= n <= 255 (fits within 8 bits)", "0 <= l <= r <= 7"],
    example: {
      input: "n = 170, l = 2, r = 4",
      output: "182",
      explanation:
        "170 is 10101010. The mask for positions 2..4 is 28 (00011100); 170 ^ 28 = 182 (10110110), flipping bits 2, 3, and 4 (0,1,0 → 1,0,1) and leaving every other bit unchanged.",
    },
  },
  whatIsIt:
    "Toggling bits in a range means flipping every bit between two positions (0 becomes 1, 1 becomes 0) while leaving every other bit untouched.",
  whyUseful:
    "This pattern — build a mask, then combine it with the target using a bitwise operator — is the general template behind setting, clearing, and toggling arbitrary groups of bits, common in flags and hardware registers.",
  howItWorks: [
    "Build a mask with 1s exactly in the positions you want to flip: ((1 << width) - 1) gives `width` ones at the bottom, then shifting left by l slides them into positions l..r.",
    "XOR the number with that mask: XOR flips a bit wherever the mask has a 1 (0→1 or 1→0), and leaves it unchanged wherever the mask has a 0.",
    "Because the mask is 0 everywhere outside [l, r], every bit outside the range passes through the XOR untouched — only the targeted bits ever flip.",
    "The same build-a-mask-then-combine template sets bits with `n | mask` and clears bits with `n & ~mask`, just by swapping the combining operator.",
  ],
  limitations: ["This demo works within an 8-bit view (positions 0-7); the same mask-and-XOR technique works at any bit width."],
  diagram: `<svg viewBox="0 0 640 190" xmlns="http://www.w3.org/2000/svg" width="100%" style="max-width:640px">
  <text x="20" y="18" font-family="system-ui, sans-serif" font-size="12" fill="var(--text-secondary)">n = 170, l = 2, r = 4: mask = 28 (00011100); 170 ^ 28 = 182</text>
  <text x="10" y="42" font-family="system-ui, sans-serif" font-size="11" fill="var(--text-muted)">n = 170</text>
  <text x="10" y="92" font-family="system-ui, sans-serif" font-size="11" fill="var(--text-muted)">mask</text>
  <text x="10" y="142" font-family="system-ui, sans-serif" font-size="11" fill="var(--text-muted)">result</text>
  <g font-family="monospace" font-size="13" text-anchor="middle" dominant-baseline="middle">
    <rect x="70" y="26" width="30" height="30" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="85" y="42" fill="var(--text-primary)">1</text>
    <rect x="104" y="26" width="30" height="30" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="119" y="42" fill="var(--text-primary)">0</text>
    <rect x="138" y="26" width="30" height="30" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="153" y="42" fill="var(--text-primary)">1</text>
    <rect x="172" y="26" width="30" height="30" rx="5" fill="var(--accent-purple)" fill-opacity="0.15" stroke="var(--accent-purple)" stroke-width="2.5" /><text x="187" y="42" fill="var(--text-primary)">0</text>
    <rect x="206" y="26" width="30" height="30" rx="5" fill="var(--accent-purple)" fill-opacity="0.15" stroke="var(--accent-purple)" stroke-width="2.5" /><text x="221" y="42" fill="var(--text-primary)">1</text>
    <rect x="240" y="26" width="30" height="30" rx="5" fill="var(--accent-purple)" fill-opacity="0.15" stroke="var(--accent-purple)" stroke-width="2.5" /><text x="255" y="42" fill="var(--text-primary)">0</text>
    <rect x="274" y="26" width="30" height="30" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="289" y="42" fill="var(--text-primary)">1</text>
    <rect x="308" y="26" width="30" height="30" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="323" y="42" fill="var(--text-primary)">0</text>
    <rect x="70" y="76" width="30" height="30" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="85" y="92" fill="var(--text-primary)">0</text>
    <rect x="104" y="76" width="30" height="30" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="119" y="92" fill="var(--text-primary)">0</text>
    <rect x="138" y="76" width="30" height="30" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="153" y="92" fill="var(--text-primary)">0</text>
    <rect x="172" y="76" width="30" height="30" rx="5" fill="var(--accent-purple)" fill-opacity="0.15" stroke="var(--accent-purple)" stroke-width="2.5" /><text x="187" y="92" fill="var(--text-primary)">1</text>
    <rect x="206" y="76" width="30" height="30" rx="5" fill="var(--accent-purple)" fill-opacity="0.15" stroke="var(--accent-purple)" stroke-width="2.5" /><text x="221" y="92" fill="var(--text-primary)">1</text>
    <rect x="240" y="76" width="30" height="30" rx="5" fill="var(--accent-purple)" fill-opacity="0.15" stroke="var(--accent-purple)" stroke-width="2.5" /><text x="255" y="92" fill="var(--text-primary)">1</text>
    <rect x="274" y="76" width="30" height="30" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="289" y="92" fill="var(--text-primary)">0</text>
    <rect x="308" y="76" width="30" height="30" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="323" y="92" fill="var(--text-primary)">0</text>
    <rect x="70" y="126" width="30" height="30" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="85" y="142" fill="var(--text-primary)">1</text>
    <rect x="104" y="126" width="30" height="30" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="119" y="142" fill="var(--text-primary)">0</text>
    <rect x="138" y="126" width="30" height="30" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="153" y="142" fill="var(--text-primary)">1</text>
    <rect x="172" y="126" width="30" height="30" rx="5" fill="var(--accent-cyan)" fill-opacity="0.15" stroke="var(--accent-cyan)" stroke-width="2.5" /><text x="187" y="142" fill="var(--text-primary)">1</text>
    <rect x="206" y="126" width="30" height="30" rx="5" fill="var(--accent-cyan)" fill-opacity="0.15" stroke="var(--accent-cyan)" stroke-width="2.5" /><text x="221" y="142" fill="var(--text-primary)">0</text>
    <rect x="240" y="126" width="30" height="30" rx="5" fill="var(--accent-cyan)" fill-opacity="0.15" stroke="var(--accent-cyan)" stroke-width="2.5" /><text x="255" y="142" fill="var(--text-primary)">1</text>
    <rect x="274" y="126" width="30" height="30" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="289" y="142" fill="var(--text-primary)">1</text>
    <rect x="308" y="126" width="30" height="30" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="323" y="142" fill="var(--text-primary)">0</text>
  </g>
  <g font-size="9" fill="var(--text-muted)" text-anchor="middle">
    <text x="85" y="166">7</text><text x="119" y="166">6</text><text x="153" y="166">5</text><text x="187" y="166">4</text>
    <text x="221" y="166">3</text><text x="255" y="166">2</text><text x="289" y="166">1</text><text x="323" y="166">0</text>
  </g>
  <text x="420" y="92" font-family="system-ui, sans-serif" font-size="12" fill="var(--text-secondary)">result = 182</text>
  <text x="420" y="112" font-family="system-ui, sans-serif" font-size="10" fill="var(--text-muted)">(10110110)</text>
</svg>`,
};
