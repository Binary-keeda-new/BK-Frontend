export interface StackState {
  stack: number[];
  highlight: number | null;
  kind: "none" | "active" | "new" | "removed" | "error" | "pending";
  /** current value of the `top` index variable (-1 = empty). Tracked separately
   * from `stack.length` so the pointer's own increment/decrement can be shown
   * as a distinct moment, before the array itself is written to or shrunk. */
  top: number;
}

export interface PushInput {
  stack: number[];
  value: number;
}

export interface StackOnlyInput {
  stack: number[];
}
