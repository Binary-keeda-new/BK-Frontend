export interface ConversionState {
  primary: number[];
  secondary: number[];
  highlightIndex: number | null;
  highlightArray: "primary" | "secondary" | null;
  kind: "none" | "active" | "new" | "removed" | "error";
  resultValue: number | null;
}

export interface PushViaQueueInput {
  primary: number[];
  value: number;
}

export interface PopViaQueueInput {
  primary: number[];
}

export interface EnqueueViaStacksInput {
  primary: number[];
  secondary: number[];
  value: number;
}

export interface DequeueViaStacksInput {
  primary: number[];
  secondary: number[];
}
