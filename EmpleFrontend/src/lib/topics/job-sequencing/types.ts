export interface Job {
  id: string;
  deadline: number;
  profit: number;
}

export interface JobSequencingState {
  sortedJobs: Job[];
  slots: (string | null)[];
  currentJobIndex: number | null;
  scanSlot: number | null;
  scheduled: string[];
  totalProfit: number;
}

export interface JobSequencingInput {
  jobs: Job[];
}
