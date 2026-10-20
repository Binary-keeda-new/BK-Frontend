export interface StackFrame {
  id: number;
  n: number;
  result: number | null;
}

export interface RecursionState {
  callStack: StackFrame[];
  highlightId: number | null;
  phase: "calling" | "base-case" | "returning";
}

export interface RecursionInput {
  n: number;
}
