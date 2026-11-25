import type { LearnInfo } from "@/lib/engine/types";

export const majorityElementLearnInfo: LearnInfo = {
  problemStatement: {
    description:
      "Given an array of n integers, find the element that appears more than n/2 times, assuming such a majority element exists. Solve it in one pass using only O(1) extra space, without a frequency map.",
    constraints: [
      "1 <= array.length <= 10^5",
      "-10^9 <= array[i] <= 10^9",
      "A majority element is assumed to exist for the guarantee to hold, though the algorithm still runs without one",
    ],
    example: {
      input: "array = [3, 3, 4, 2, 3, 3, 2, 2, 3]",
      output: "3",
      explanation: "3 appears 5 times out of 9 elements (more than n/2 = 4.5), so it survives the Boyer-Moore vote as the majority element.",
    },
  },
  whatIsIt:
    "The majority element is the value that appears more than n/2 times in an array (if one exists). The Boyer-Moore Voting Algorithm finds it in one pass with O(1) extra space.",
  whyUseful:
    "A hash-map frequency count also finds it in O(n) time, but needs O(n) extra space. Boyer-Moore does it with just two variables.",
  howItWorks: [
    "Keep a current candidate and a vote count, starting with the first element and count 1.",
    "Each time the next element matches the candidate, increment the count; each time it doesn't, decrement it.",
    "If the count ever hits 0, discard the current candidate and start fresh with the next element.",
    "The survivor is the majority element — IF one actually exists, which is why a verification pass is worth doing afterward.",
  ],
  limitations: [
    "The algorithm always produces SOME candidate, even if no majority element exists — a verification pass (counting the candidate's actual occurrences) is required to confirm it's really a majority.",
  ],
  diagram: `<svg viewBox="0 0 640 170" xmlns="http://www.w3.org/2000/svg" width="100%" style="max-width:640px">
  <defs>
    <marker id="arrow-majority-element" markerWidth="8" markerHeight="8" refX="4" refY="4" orient="auto">
      <path d="M0,0 L8,4 L0,8 Z" fill="var(--text-muted)" />
    </marker>
  </defs>
  <text x="20" y="18" font-family="system-ui, sans-serif" font-size="12" fill="var(--text-secondary)">array = [3, 3, 4, 2, 3, 3, 2, 2, 3] — index 1 matches the candidate</text>
  <rect x="20" y="34" width="40" height="40" rx="6" fill="var(--accent-green)" fill-opacity="0.15" stroke="var(--accent-green)" stroke-width="2.5" /><text x="40" y="54" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">3</text><text x="40" y="86" font-size="10" fill="var(--text-muted)" text-anchor="middle">0</text>
  <rect x="68" y="34" width="40" height="40" rx="6" fill="var(--accent-cyan)" fill-opacity="0.15" stroke="var(--accent-cyan)" stroke-width="2.5" /><text x="88" y="54" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">3</text><text x="88" y="86" font-size="10" fill="var(--text-muted)" text-anchor="middle">1</text>
  <rect x="116" y="34" width="40" height="40" rx="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="136" y="54" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">4</text><text x="136" y="86" font-size="10" fill="var(--text-muted)" text-anchor="middle">2</text>
  <rect x="164" y="34" width="40" height="40" rx="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="184" y="54" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">2</text><text x="184" y="86" font-size="10" fill="var(--text-muted)" text-anchor="middle">3</text>
  <rect x="212" y="34" width="40" height="40" rx="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="232" y="54" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">3</text><text x="232" y="86" font-size="10" fill="var(--text-muted)" text-anchor="middle">4</text>
  <rect x="260" y="34" width="40" height="40" rx="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="280" y="54" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">3</text><text x="280" y="86" font-size="10" fill="var(--text-muted)" text-anchor="middle">5</text>
  <rect x="308" y="34" width="40" height="40" rx="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="328" y="54" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">2</text><text x="328" y="86" font-size="10" fill="var(--text-muted)" text-anchor="middle">6</text>
  <rect x="356" y="34" width="40" height="40" rx="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="376" y="54" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">2</text><text x="376" y="86" font-size="10" fill="var(--text-muted)" text-anchor="middle">7</text>
  <rect x="404" y="34" width="40" height="40" rx="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="424" y="54" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">3</text><text x="424" y="86" font-size="10" fill="var(--text-muted)" text-anchor="middle">8</text>
  <path d="M40,110 L40,80" stroke="var(--accent-green)" stroke-width="1.5" marker-end="url(#arrow-majority-element)" />
  <text x="40" y="124" font-size="11" fill="var(--accent-green)" text-anchor="middle">candidate</text>
  <path d="M88,140 L88,80" stroke="var(--accent-cyan)" stroke-width="1.5" marker-end="url(#arrow-majority-element)" />
  <text x="88" y="154" font-size="11" fill="var(--accent-cyan)" text-anchor="middle">match → count=2</text>
</svg>`,
};
