import type { LearnInfo } from "@/lib/engine/types";

export const trappingRainWaterLearnInfo: LearnInfo = {
  problemStatement: {
    description:
      "Given n non-negative integers representing the height of bars in an elevation map, where each bar has a width of 1, compute how much rainwater the terrain can trap between the bars after it rains.",
    constraints: [
      "1 <= heights.length <= 2 * 10^4",
      "0 <= heights[i] <= 10^5",
      "Bars have unit width and sit on a flat floor.",
    ],
    example: {
      input: "heights = [0,1,0,2,1,0,1,3,2,1,2,1]",
      output: "6",
      explanation: "Water pools above the shorter bars wherever a taller wall exists on both sides — 6 units in total get trapped.",
    },
  },
  whatIsIt:
    "Given a row of bar heights, compute how much rainwater would be trapped between them after a rainfall.",
  whyUseful:
    "A brute-force solution looks left and right from every bar for its tallest neighbor — O(n²). The two-pointer technique finds the same answer in a single O(n) pass.",
  howItWorks: [
    "Water trapped above any bar is bounded by the SHORTER of the tallest wall to its left and the tallest wall to its right.",
    "Maintain two pointers closing in from both ends, along with the tallest wall seen so far on each side.",
    "Always move the pointer on the side with the smaller running max — that side's trapped amount is now fully determined, because the far wall is guaranteed to be at least as tall.",
    "If the current bar is a new tallest wall on its side, no water sits above it; otherwise, the gap between the wall and the bar is trapped water.",
  ],
  limitations: ["Assumes a 1D row of bars — a 2D 'trapping rain water II' version needs a very different (priority-queue-based) approach."],
  diagram: `<svg viewBox="0 0 640 200" xmlns="http://www.w3.org/2000/svg" width="100%" style="max-width:640px">
  <text x="320" y="18" font-family="system-ui, sans-serif" font-size="12" fill="var(--text-secondary)" text-anchor="middle">heights = [0,1,0,2,1,0,1,3,2,1,2,1] — trapped water = 6</text>
  <line x1="15" y1="160" x2="572" y2="160" stroke="var(--border-subtle)" stroke-width="1.5" />
  <rect x="66" y="135" width="40" height="25" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" />
  <rect x="112" y="135" width="40" height="25" fill="var(--accent-blue)" fill-opacity="0.2" stroke="var(--accent-blue)" stroke-width="2" />
  <rect x="158" y="110" width="40" height="50" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" />
  <rect x="204" y="135" width="40" height="25" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" />
  <rect x="204" y="110" width="40" height="25" fill="var(--accent-blue)" fill-opacity="0.2" stroke="var(--accent-blue)" stroke-width="2" />
  <rect x="250" y="110" width="40" height="50" fill="var(--accent-blue)" fill-opacity="0.2" stroke="var(--accent-blue)" stroke-width="2" />
  <rect x="296" y="135" width="40" height="25" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" />
  <rect x="296" y="110" width="40" height="25" fill="var(--accent-blue)" fill-opacity="0.2" stroke="var(--accent-blue)" stroke-width="2" />
  <rect x="342" y="85" width="40" height="75" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" />
  <rect x="388" y="110" width="40" height="50" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" />
  <rect x="434" y="135" width="40" height="25" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" />
  <rect x="434" y="110" width="40" height="25" fill="var(--accent-blue)" fill-opacity="0.2" stroke="var(--accent-blue)" stroke-width="2" />
  <rect x="480" y="110" width="40" height="50" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" />
  <rect x="526" y="135" width="40" height="25" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" />
  <text x="40" y="175" font-size="10" fill="var(--text-muted)" text-anchor="middle">0</text>
  <text x="86" y="175" font-size="10" fill="var(--text-muted)" text-anchor="middle">1</text>
  <text x="132" y="175" font-size="10" fill="var(--text-muted)" text-anchor="middle">2</text>
  <text x="178" y="175" font-size="10" fill="var(--text-muted)" text-anchor="middle">3</text>
  <text x="224" y="175" font-size="10" fill="var(--text-muted)" text-anchor="middle">4</text>
  <text x="270" y="175" font-size="10" fill="var(--text-muted)" text-anchor="middle">5</text>
  <text x="316" y="175" font-size="10" fill="var(--text-muted)" text-anchor="middle">6</text>
  <text x="362" y="175" font-size="10" fill="var(--text-muted)" text-anchor="middle">7</text>
  <text x="408" y="175" font-size="10" fill="var(--text-muted)" text-anchor="middle">8</text>
  <text x="454" y="175" font-size="10" fill="var(--text-muted)" text-anchor="middle">9</text>
  <text x="500" y="175" font-size="10" fill="var(--text-muted)" text-anchor="middle">10</text>
  <text x="546" y="175" font-size="10" fill="var(--text-muted)" text-anchor="middle">11</text>
</svg>`,
};
