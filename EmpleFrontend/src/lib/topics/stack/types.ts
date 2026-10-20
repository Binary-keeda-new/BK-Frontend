export interface StackState {
  stack: number[];
  highlight: number | null;
  kind: "none" | "active" | "new" | "removed" | "error";
}

export interface PushInput {
  stack: number[];
  value: number;
}

export interface StackOnlyInput {
  stack: number[];
}
