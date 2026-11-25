import type { LearnInfo } from "@/lib/engine/types";

export const allocatePagesLearnInfo: LearnInfo = {
  problemStatement: {
    description:
      "Given an array of book page counts listed in a fixed order, and a number of students, split the books into that many contiguous groups — each student reads one unbroken block of consecutive books, and every book must be assigned — so that the maximum total pages read by any single student is as small as possible. Return that minimized maximum.",
    constraints: [
      "1 <= students <= number of books (the visualizer rejects more students than books).",
      "Every page count is a positive integer; the randomizer uses 4-6 books with page counts between 10 and 89.",
      "Books must stay in their original order — a student's books form a contiguous run, not an arbitrary subset.",
      "At least one book and at least one student are required.",
    ],
    example: {
      input: "pages = [12, 34, 67, 90], students = 2",
      output: "113",
      explanation: "Splitting into {12, 34, 67} (sum 113) and {90} (sum 90) minimizes the worst student's total — no valid contiguous 2-way split achieves a maximum below 113.",
    },
  },
  whatIsIt:
    "Given a sequence of books (each with a page count) and a number of students, assign each student a contiguous block of books so that the student who reads the most pages reads as few as possible.",
  whyUseful:
    "It's the canonical example of \"binary search on the answer\": instead of searching an array, you binary search over the space of possible ANSWERS (here, the minimum achievable maximum), using a cheap feasibility check at each guess.",
  howItWorks: [
    "The answer must be between max(pages) (one student per book extreme) and sum(pages) (one student gets everything).",
    "For a candidate max-pages-per-student, greedily walk the books: keep adding to the current student's pile until it would exceed the cap, then start a new student.",
    "If the number of students needed ≤ available students, the candidate is feasible — try a smaller cap.",
    "If not, the candidate is too tight — try a larger cap.",
    "Binary search converges on the smallest feasible cap.",
  ],
  limitations: ["Assumes books must stay in their given order (contiguous allocation) — reordering books isn't considered."],
  diagram: `<svg viewBox="0 0 640 220" xmlns="http://www.w3.org/2000/svg" width="100%" style="max-width:640px">
  <text x="16" y="20" font-family="system-ui, sans-serif" font-size="12" fill="var(--text-secondary)">Binary search the answer: pages = [12, 34, 67, 90], students = 2</text>
  <line x1="60" y1="55" x2="580" y2="55" stroke="var(--border-subtle)" stroke-width="2" />
  <line x1="60" y1="46" x2="60" y2="64" stroke="var(--text-muted)" stroke-width="1.5" />
  <line x1="320" y1="40" x2="320" y2="70" stroke="var(--accent-cyan)" stroke-width="2.5" />
  <line x1="580" y1="46" x2="580" y2="64" stroke="var(--text-muted)" stroke-width="1.5" />
  <text x="60" y="36" font-family="system-ui, sans-serif" font-size="11" fill="var(--text-muted)" text-anchor="middle">low = 90</text>
  <text x="320" y="30" font-family="system-ui, sans-serif" font-size="12" fill="var(--accent-cyan)" text-anchor="middle">mid = 113 (candidate cap)</text>
  <text x="580" y="36" font-family="system-ui, sans-serif" font-size="11" fill="var(--text-muted)" text-anchor="middle">high = 203</text>
  <text x="16" y="92" font-family="system-ui, sans-serif" font-size="12" fill="var(--text-secondary)">Feasibility check for cap = 113: greedily fill each student until adding the next book would exceed it.</text>
  <g font-family="monospace" font-size="13" text-anchor="middle" dominant-baseline="middle">
    <rect x="60" y="110" width="60" height="40" rx="6" fill="var(--accent-cyan)" fill-opacity="0.15" stroke="var(--accent-cyan)" stroke-width="2.5" /><text x="90" y="130" fill="var(--text-primary)">12</text>
    <rect x="130" y="110" width="60" height="40" rx="6" fill="var(--accent-cyan)" fill-opacity="0.15" stroke="var(--accent-cyan)" stroke-width="2.5" /><text x="160" y="130" fill="var(--text-primary)">34</text>
    <rect x="200" y="110" width="60" height="40" rx="6" fill="var(--accent-cyan)" fill-opacity="0.15" stroke="var(--accent-cyan)" stroke-width="2.5" /><text x="230" y="130" fill="var(--text-primary)">67</text>
    <rect x="290" y="110" width="60" height="40" rx="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="320" y="130" fill="var(--text-primary)">90</text>
  </g>
  <line x1="60" y1="162" x2="260" y2="162" stroke="var(--accent-cyan)" stroke-width="2" />
  <text x="160" y="180" font-family="system-ui, sans-serif" font-size="12" fill="var(--accent-cyan)" text-anchor="middle">student 1: 12+34+67 = 113 pages (== cap, the bottleneck)</text>
  <line x1="290" y1="162" x2="350" y2="162" stroke="var(--text-muted)" stroke-width="2" />
  <text x="320" y="200" font-family="system-ui, sans-serif" font-size="12" fill="var(--text-secondary)" text-anchor="middle">student 2: 90 pages</text>
</svg>`,
};
