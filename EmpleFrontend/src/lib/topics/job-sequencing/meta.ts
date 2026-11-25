import type { LearnInfo } from "@/lib/engine/types";

export const jobSequencingLearnInfo: LearnInfo = {
  problemStatement: {
    description:
      "Given a list of jobs, each with a deadline and a profit, where every job takes exactly one unit of time and at most one job can run per time slot, select and schedule a subset of jobs — each finishing at or before its own deadline — that maximizes total profit.",
    constraints: [
      "1 <= number of jobs <= 10",
      "1 <= deadline[i] <= 50",
      "1 <= profit[i] <= 1000",
      "Each job occupies exactly one time unit, and at most one job may occupy any given time slot.",
      "A job not scheduled by its deadline contributes nothing and is simply dropped.",
    ],
    example: {
      input: "jobs = [a(deadline4,profit20), b(deadline1,profit10), c(deadline1,profit40), d(deadline1,profit30)]",
      output: "schedule = [c, -, -, a], total profit = 60",
      explanation:
        "Sorted by profit (c=40, d=30, a=20, b=10): c takes slot 1 (its only option). d then finds slot 1 already taken and is dropped. a takes slot 4, the latest free slot at or before its deadline. b also finds slot 1 taken and is dropped. Total profit = 40 + 20 = 60.",
    },
  },
  whatIsIt:
    "Given jobs, each with a profit and a deadline (and taking one unit of time, with at most one job running per time slot), schedule a subset of jobs to maximize total profit, where a job only counts if it finishes by its deadline.",
  whyUseful:
    "It's a classic greedy-algorithm teaching example: sorting by the 'right' criterion (profit) and making locally-optimal placements turns out to be globally optimal here, without needing dynamic programming.",
  howItWorks: [
    "Sort all jobs by profit, highest first.",
    "For each job (in that order), try to place it in the LATEST free time slot at or before its deadline — scanning backward from the deadline.",
    "If a free slot is found, schedule the job there and add its profit. If every slot up to its deadline is already taken, the job is dropped.",
    "Placing in the latest possible slot (rather than the earliest) preserves earlier slots for jobs with tighter deadlines, which is what makes the greedy choice safe.",
  ],
  limitations: ["Each job is assumed to take exactly one time unit — jobs with different durations need a different (typically more complex) scheduling algorithm."],
  diagram: `<svg viewBox="0 0 640 210" xmlns="http://www.w3.org/2000/svg" width="100%" style="max-width:640px">
  <defs>
    <marker id="arrow-jobseq" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M0,0 L10,5 L0,10 z" fill="var(--text-muted)" />
    </marker>
  </defs>
  <text x="20" y="18" font-family="system-ui, sans-serif" font-size="12" fill="var(--text-secondary)">Sorted by profit: c(40) &gt; d(30) &gt; a(20) &gt; b(10)</text>
  <text x="95" y="96" font-size="11" fill="var(--text-muted)" text-anchor="middle">Slot 1</text>
  <rect x="60" y="104" width="70" height="50" rx="6" stroke="var(--accent-green)" stroke-width="2.5" fill="var(--accent-green)" fill-opacity="0.15"/>
  <text x="95" y="124" font-size="12" fill="var(--text-primary)" text-anchor="middle" font-weight="600">c</text>
  <text x="95" y="142" font-size="11" fill="var(--text-secondary)" text-anchor="middle">profit 40</text>
  <text x="185" y="96" font-size="11" fill="var(--text-muted)" text-anchor="middle">Slot 2</text>
  <rect x="150" y="104" width="70" height="50" rx="6" fill="none" stroke="var(--border-subtle)" stroke-width="1.5" stroke-dasharray="4 3"/>
  <text x="185" y="132" font-size="11" fill="var(--text-muted)" text-anchor="middle">free</text>
  <text x="275" y="96" font-size="11" fill="var(--text-muted)" text-anchor="middle">Slot 3</text>
  <rect x="240" y="104" width="70" height="50" rx="6" fill="none" stroke="var(--border-subtle)" stroke-width="1.5" stroke-dasharray="4 3"/>
  <text x="275" y="132" font-size="11" fill="var(--text-muted)" text-anchor="middle">free</text>
  <text x="365" y="96" font-size="11" fill="var(--text-muted)" text-anchor="middle">Slot 4</text>
  <rect x="330" y="104" width="70" height="50" rx="6" stroke="var(--accent-green)" stroke-width="2.5" fill="var(--accent-green)" fill-opacity="0.15"/>
  <text x="365" y="124" font-size="12" fill="var(--text-primary)" text-anchor="middle" font-weight="600">a</text>
  <text x="365" y="142" font-size="11" fill="var(--text-secondary)" text-anchor="middle">profit 20</text>
  <rect x="460" y="20" width="150" height="34" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5"/>
  <text x="535" y="41" font-size="12" fill="var(--text-secondary)" text-anchor="middle">d (deadline1, profit30)</text>
  <rect x="460" y="64" width="150" height="34" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5"/>
  <text x="535" y="85" font-size="12" fill="var(--text-secondary)" text-anchor="middle">b (deadline1, profit10)</text>
  <path d="M460,54 C 300,90 180,100 128,112" fill="none" stroke="var(--text-muted)" stroke-width="1.3" stroke-dasharray="3 2" marker-end="url(#arrow-jobseq)"/>
  <path d="M460,78 C 300,100 180,108 128,118" fill="none" stroke="var(--text-muted)" stroke-width="1.3" stroke-dasharray="3 2" marker-end="url(#arrow-jobseq)"/>
  <text x="535" y="118" font-size="12" fill="var(--text-muted)" text-anchor="middle">slot 1 taken — dropped</text>
  <text x="95" y="188" font-size="12" fill="var(--text-secondary)" text-anchor="middle">Total profit = 40 + 20 = 60</text>
</svg>`,
};
