export type BranchKind = "positive" | "negative" | "zero";

export interface BranchState {
  value: number;
  checking: "positive" | "negative" | null;
  branchTaken: BranchKind | null;
  output: string | null;
}

export interface BranchInput {
  value: number;
}
