import type { LearnInfo } from "@/lib/engine/types";

export const jobSequencingLearnInfo: LearnInfo = {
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
};
