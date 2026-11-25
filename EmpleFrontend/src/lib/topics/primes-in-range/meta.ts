import type { LearnInfo } from "@/lib/engine/types";

export const primesInRangeLearnInfo: LearnInfo = {
  problemStatement: {
    description:
      "Given two integers L and R, return every prime number p such that L <= p <= R. Build a Sieve of Eratosthenes up to R once, then read off the primes that fall inside [L, R], rather than testing each number individually.",
    constraints: [
      "2 <= L <= R <= 100",
      "The sieve is built once up to R",
      "A number is reported only if it is prime AND lies within [L, R]",
    ],
    example: {
      input: "L = 10, R = 20",
      output: "11, 13, 17, 19",
      explanation: "After sieving multiples of 2, 3 and so on up to √20, the unmarked numbers in [10, 20] are exactly 11, 13, 17, and 19.",
    },
  },
  whatIsIt:
    "Find every prime number within a range [L, R] using the Sieve of Eratosthenes: mark every multiple of every prime as composite, and whatever's left unmarked is prime.",
  whyUseful:
    "Checking each number individually for primality (trial division) costs O(√n) per number. A sieve amortizes that cost across the whole range, finding every prime up to R in O(R log log R) total.",
  howItWorks: [
    "Start assuming every number from 2 to R might be prime.",
    "For each number p that's still unmarked, it must be prime (nothing smaller marked it) — mark every multiple of p starting from p² (smaller multiples were already marked by smaller primes).",
    "Stop once p² exceeds R — any remaining unmarked composite would have to have a factor ≤ √R, which would already have marked it.",
    "Read off every unmarked number in [L, R] as a prime.",
  ],
  limitations: ["Memory grows with R, not with the size of the range — sieving up to a very large R just to query a narrow high range wastes space; a segmented sieve fixes this but adds complexity."],
  diagram: `<svg viewBox="0 0 640 170" xmlns="http://www.w3.org/2000/svg" width="100%" style="max-width:640px">
  <text x="20" y="18" font-family="system-ui, sans-serif" font-size="12" fill="var(--text-secondary)">Sieve up to 20 — cyan numbers in [10, 20] are the unmarked primes</text>
  <rect x="20" y="30" width="34" height="30" rx="5" fill="var(--accent-green)" fill-opacity="0.12" stroke="var(--accent-green)" stroke-width="1.5" /><text x="37" y="48" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">2</text>
  <rect x="58" y="30" width="34" height="30" rx="5" fill="var(--accent-green)" fill-opacity="0.12" stroke="var(--accent-green)" stroke-width="1.5" /><text x="75" y="48" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">3</text>
  <rect x="96" y="30" width="34" height="30" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="113" y="48" font-size="12" fill="var(--text-muted)" text-anchor="middle" dominant-baseline="middle">4</text>
  <rect x="134" y="30" width="34" height="30" rx="5" fill="var(--accent-green)" fill-opacity="0.12" stroke="var(--accent-green)" stroke-width="1.5" /><text x="151" y="48" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">5</text>
  <rect x="172" y="30" width="34" height="30" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="189" y="48" font-size="12" fill="var(--text-muted)" text-anchor="middle" dominant-baseline="middle">6</text>
  <rect x="210" y="30" width="34" height="30" rx="5" fill="var(--accent-green)" fill-opacity="0.12" stroke="var(--accent-green)" stroke-width="1.5" /><text x="227" y="48" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">7</text>
  <rect x="248" y="30" width="34" height="30" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="265" y="48" font-size="12" fill="var(--text-muted)" text-anchor="middle" dominant-baseline="middle">8</text>
  <rect x="286" y="30" width="34" height="30" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="303" y="48" font-size="12" fill="var(--text-muted)" text-anchor="middle" dominant-baseline="middle">9</text>
  <rect x="324" y="30" width="34" height="30" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="341" y="48" font-size="12" fill="var(--text-muted)" text-anchor="middle" dominant-baseline="middle">10</text>
  <rect x="20" y="70" width="34" height="30" rx="5" fill="var(--accent-cyan)" fill-opacity="0.15" stroke="var(--accent-cyan)" stroke-width="2.5" /><text x="37" y="88" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">11</text>
  <rect x="58" y="70" width="34" height="30" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="75" y="88" font-size="12" fill="var(--text-muted)" text-anchor="middle" dominant-baseline="middle">12</text>
  <rect x="96" y="70" width="34" height="30" rx="5" fill="var(--accent-cyan)" fill-opacity="0.15" stroke="var(--accent-cyan)" stroke-width="2.5" /><text x="113" y="88" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">13</text>
  <rect x="134" y="70" width="34" height="30" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="151" y="88" font-size="12" fill="var(--text-muted)" text-anchor="middle" dominant-baseline="middle">14</text>
  <rect x="172" y="70" width="34" height="30" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="189" y="88" font-size="12" fill="var(--text-muted)" text-anchor="middle" dominant-baseline="middle">15</text>
  <rect x="210" y="70" width="34" height="30" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="227" y="88" font-size="12" fill="var(--text-muted)" text-anchor="middle" dominant-baseline="middle">16</text>
  <rect x="248" y="70" width="34" height="30" rx="5" fill="var(--accent-cyan)" fill-opacity="0.15" stroke="var(--accent-cyan)" stroke-width="2.5" /><text x="265" y="88" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">17</text>
  <rect x="286" y="70" width="34" height="30" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="303" y="88" font-size="12" fill="var(--text-muted)" text-anchor="middle" dominant-baseline="middle">18</text>
  <rect x="324" y="70" width="34" height="30" rx="5" fill="var(--accent-cyan)" fill-opacity="0.15" stroke="var(--accent-cyan)" stroke-width="2.5" /><text x="341" y="88" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">19</text>
  <rect x="362" y="70" width="34" height="30" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="379" y="88" font-size="12" fill="var(--text-muted)" text-anchor="middle" dominant-baseline="middle">20</text>
  <text x="440" y="40" font-family="system-ui, sans-serif" font-size="12" fill="var(--text-secondary)">green = prime, outside [L, R]</text>
  <text x="440" y="60" font-family="system-ui, sans-serif" font-size="12" fill="var(--text-secondary)">cyan = prime, inside [10, 20]</text>
  <text x="440" y="80" font-family="system-ui, sans-serif" font-size="12" fill="var(--text-secondary)">gray = marked composite</text>
</svg>`,
};
