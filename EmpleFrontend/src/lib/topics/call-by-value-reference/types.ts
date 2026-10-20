export type CallByMode = "value" | "reference";

export interface CallByState {
  callerValue: number;
  calleeValue: number | null;
  mode: CallByMode;
  linked: boolean;
  highlightKind: "none" | "active" | "modified" | "linked";
}
