export interface QueueState {
  queue: number[];
  highlight: number | null;
  kind: "none" | "active" | "new" | "removed" | "error";
}

export interface EnqueueInput {
  queue: number[];
  value: number;
}

export interface QueueOnlyInput {
  queue: number[];
}
