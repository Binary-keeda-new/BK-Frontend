import type { ExecutionStep, ExecutionTrace, OperationDef } from "@/lib/engine/types";
import type { Job, JobSequencingState, JobSequencingInput } from "./types";

function step(
  sortedJobs: Job[],
  slots: (string | null)[],
  currentJobIndex: number | null,
  scanSlot: number | null,
  scheduled: string[],
  totalProfit: number,
  tag: string,
  explanation: string,
  isFinal = false
): ExecutionStep<JobSequencingState> {
  return {
    state: { sortedJobs: [...sortedJobs], slots: [...slots], currentJobIndex, scanSlot, scheduled: [...scheduled], totalProfit },
    tag,
    explanation,
    isFinal,
  };
}

export function runJobSequencing(input: JobSequencingInput): ExecutionTrace<JobSequencingState> {
  const { jobs } = input;
  const steps: ExecutionStep<JobSequencingState>[] = [];

  if (jobs.length === 0) {
    steps.push(step([], [], null, null, [], 0, "error", "Enter at least one job.", true));
    return { operationLabel: "Schedule Jobs", steps };
  }

  const maxDeadline = Math.max(...jobs.map((j) => j.deadline));
  const sorted = [...jobs].sort((a, b) => b.profit - a.profit);
  const slots: (string | null)[] = new Array(maxDeadline).fill(null);
  const scheduled: string[] = [];
  let totalProfit = 0;

  steps.push(
    step(sorted, slots, null, null, scheduled, totalProfit, "start", `Sorted jobs by profit, highest first: ${sorted.map((j) => `${j.id} (profit ${j.profit}, deadline ${j.deadline})`).join(", ")}.`)
  );

  for (let idx = 0; idx < sorted.length; idx++) {
    const job = sorted[idx];
    let placed = false;
    const startSlot = Math.min(job.deadline, maxDeadline) - 1;
    for (let t = startSlot; t >= 0; t--) {
      steps.push(
        step(sorted, slots, idx, t, scheduled, totalProfit, "scan", `Trying to place job ${job.id} (deadline ${job.deadline}) in slot ${t + 1}.`)
      );
      if (slots[t] === null) {
        slots[t] = job.id;
        scheduled.push(job.id);
        totalProfit += job.profit;
        placed = true;
        steps.push(
          step(sorted, slots, idx, t, scheduled, totalProfit, "place", `Slot ${t + 1} is free — scheduling job ${job.id} there. Total profit is now ${totalProfit}.`)
        );
        break;
      }
    }
    if (!placed) {
      steps.push(
        step(sorted, slots, idx, null, scheduled, totalProfit, "skip", `No free slot at or before deadline ${job.deadline} for job ${job.id} — it's dropped.`)
      );
    }
  }

  steps.push(
    step(sorted, slots, null, null, scheduled, totalProfit, "done", `Final schedule: [${slots.map((s) => s ?? "—").join(", ")}]. Total profit = ${totalProfit}.`, true)
  );

  return { operationLabel: "Schedule Jobs", steps };
}

export const jobSequencingOperation: OperationDef<JobSequencingInput, JobSequencingState> = {
  id: "schedule",
  label: "Schedule Jobs",
  description:
    "Sort jobs by profit descending, then greedily place each job in the latest free time slot at or before its deadline.",
  run: runJobSequencing,
  complexity: {
    time: { single: "O(n² ) with a plain slot array (O(n log n) with Union-Find to find the latest free slot in near-O(1))" },
    space: "O(max deadline)",
    notes: ["Provable optimal by an exchange argument: swapping a lower-profit scheduled job for a higher-profit unscheduled one that could still fit never decreases total profit."],
  },
  sourceByLanguage: {
    cpp: {
      code: `struct Job { int id; int deadline; int profit; };

int jobSequencing(vector<Job>& jobs, int maxDeadline) {
    sort(jobs.begin(), jobs.end(), [](Job& a, Job& b) { return a.profit > b.profit; });
    vector<int> slot(maxDeadline, -1);
    int totalProfit = 0;
    for (Job& job : jobs) {
        for (int t = min(job.deadline, maxDeadline) - 1; t >= 0; t--) {
            if (slot[t] == -1) {
                slot[t] = job.id;
                totalProfit += job.profit;
                break;
            }
        }
    }
    return totalProfit;
}`,
      lineMap: { start: 4, scan: 8, place: 10, skip: 8, done: 16 },
    },
    python: {
      code: `def job_sequencing(jobs, max_deadline):
    jobs.sort(key=lambda j: j['profit'], reverse=True)
    slot = [None] * max_deadline
    total_profit = 0
    for job in jobs:
        for t in range(min(job['deadline'], max_deadline) - 1, -1, -1):
            if slot[t] is None:
                slot[t] = job['id']
                total_profit += job['profit']
                break
    return total_profit`,
      lineMap: { start: 2, scan: 6, place: 8, skip: 6, done: 11 },
    },
    java: {
      code: `int jobSequencing(List<Job> jobs, int maxDeadline) {
    jobs.sort((a, b) -> b.profit - a.profit);
    String[] slot = new String[maxDeadline];
    int totalProfit = 0;
    for (Job job : jobs) {
        for (int t = Math.min(job.deadline, maxDeadline) - 1; t >= 0; t--) {
            if (slot[t] == null) {
                slot[t] = job.id;
                totalProfit += job.profit;
                break;
            }
        }
    }
    return totalProfit;
}`,
      lineMap: { start: 2, scan: 6, place: 8, skip: 6, done: 14 },
    },
    c: {
      code: `typedef struct { char id; int deadline; int profit; } Job;

int cmp(const void* a, const void* b) {
    return ((Job*)b)->profit - ((Job*)a)->profit;
}

int jobSequencing(Job jobs[], int n, int maxDeadline) {
    qsort(jobs, n, sizeof(Job), cmp);
    int slot[maxDeadline];
    for (int i = 0; i < maxDeadline; i++) slot[i] = -1;
    int totalProfit = 0;
    for (int i = 0; i < n; i++) {
        for (int t = (jobs[i].deadline < maxDeadline ? jobs[i].deadline : maxDeadline) - 1; t >= 0; t--) {
            if (slot[t] == -1) {
                slot[t] = jobs[i].id;
                totalProfit += jobs[i].profit;
                break;
            }
        }
    }
    return totalProfit;
}`,
      lineMap: { start: 8, scan: 13, place: 15, skip: 13, done: 21 },
    },
  },
};
