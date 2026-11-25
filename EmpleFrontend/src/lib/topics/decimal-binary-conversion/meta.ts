import type { LearnInfo } from "@/lib/engine/types";

export const decimalBinaryLearnInfo: LearnInfo = {
  problemStatement: {
    description:
      "Implement two inverse conversions between number bases: given a decimal integer, produce its binary representation by repeated division by 2; given a binary string, produce its decimal value by summing each digit's place value. Both directions are restricted to an 8-bit range for a readable visualization.",
    constraints: [
      "Decimal → Binary: 0 <= value <= 255",
      "Binary → Decimal: the input is 1 to 8 characters long and contains only '0' and '1'",
      "Division always floors the quotient and keeps the remainder as a single bit (0 or 1)",
    ],
    example: {
      input: "Decimal → Binary: value = 13",
      output: "1101",
      explanation:
        "13 ÷ 2 = 6 remainder 1, 6 ÷ 2 = 3 remainder 0, 3 ÷ 2 = 1 remainder 1, 1 ÷ 2 = 0 remainder 1; reading the remainders from the last computed to the first gives 1101.",
    },
  },
  whatIsIt:
    "Computers store every value in binary (base 2). Converting between decimal (base 10, what people read) and binary (what hardware stores) is one of the most fundamental translations in computing.",
  whyUseful:
    "Understanding this conversion makes bit manipulation, memory layouts, and number systems in general much less mysterious — every other bit trick in this app builds on it.",
  howItWorks: [
    "Decimal → Binary: repeatedly divide by 2, recording the remainder (0 or 1) each time; the remainders, read bottom-to-top (last computed to first), are the binary digits from most to least significant.",
    "The division stops once the quotient reaches 0 — for an 8-bit value that takes at most 8 divisions.",
    "Binary → Decimal: multiply each binary digit by 2 raised to its position (counting from 0 at the rightmost digit), and sum the results.",
    "Both directions are inverses of each other: converting a number to binary and back always reproduces the original value.",
  ],
  limitations: ["This demo is limited to 8 bits (0-255) for a readable visualization; the same technique scales to any bit width."],
  diagram: `<svg viewBox="0 0 640 160" xmlns="http://www.w3.org/2000/svg" width="100%" style="max-width:640px">
  <defs>
    <marker id="arrow-decbin" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M 0 0 L 10 5 L 0 10 z" fill="var(--accent-purple)" />
    </marker>
  </defs>
  <text x="20" y="18" font-family="system-ui, sans-serif" font-size="12" fill="var(--text-secondary)">Decimal 13 → Binary 1101, by repeated division by 2</text>
  <text x="40" y="60" font-family="monospace" font-size="16" fill="var(--text-primary)" text-anchor="middle">13</text>
  <line x1="60" y1="58" x2="110" y2="58" stroke="var(--accent-purple)" stroke-width="2" marker-end="url(#arrow-decbin)" />
  <g font-family="monospace" font-size="13" text-anchor="middle" dominant-baseline="middle">
    <rect x="120" y="42" width="32" height="32" rx="5" fill="var(--accent-purple)" fill-opacity="0.15" stroke="var(--accent-purple)" stroke-width="2.5" /><text x="136" y="59" fill="var(--text-primary)">1</text>
    <rect x="158" y="42" width="32" height="32" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="174" y="59" fill="var(--text-primary)">1</text>
    <rect x="196" y="42" width="32" height="32" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="212" y="59" fill="var(--text-primary)">0</text>
    <rect x="234" y="42" width="32" height="32" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="250" y="59" fill="var(--text-primary)">1</text>
  </g>
  <g font-size="9" fill="var(--text-muted)" text-anchor="middle">
    <text x="136" y="88">pos 3</text><text x="174" y="88">pos 2</text><text x="212" y="88">pos 1</text><text x="250" y="88">pos 0</text>
  </g>
  <text x="185" y="115" font-family="system-ui, sans-serif" font-size="10" fill="var(--accent-purple)" text-anchor="middle">pos 0 is the first remainder computed (13 ÷ 2 = 6 r 1)</text>
  <text x="330" y="40" font-family="system-ui, sans-serif" font-size="11" fill="var(--text-muted)">13 ÷ 2 = 6 r 1</text>
  <text x="330" y="58" font-family="system-ui, sans-serif" font-size="11" fill="var(--text-muted)">6 ÷ 2 = 3 r 0</text>
  <text x="330" y="76" font-family="system-ui, sans-serif" font-size="11" fill="var(--text-muted)">3 ÷ 2 = 1 r 1</text>
  <text x="330" y="94" font-family="system-ui, sans-serif" font-size="11" fill="var(--text-muted)">1 ÷ 2 = 0 r 1</text>
  <text x="330" y="118" font-family="system-ui, sans-serif" font-size="11" fill="var(--text-secondary)">read bottom-to-top: 1 1 0 1</text>
</svg>`,
};
