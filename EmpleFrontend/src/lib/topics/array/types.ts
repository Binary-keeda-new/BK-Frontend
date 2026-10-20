export interface ArrayState {
  array: number[];
  capacity: number;
  /** indices currently visually highlighted */
  highlight: number[];
  /** semantic kind of highlight, drives color in the visualizer */
  highlightKind: "none" | "active" | "shift" | "compare" | "new" | "removed" | "grow";
  note?: string;
}

export interface InsertInput {
  array: number[];
  capacity: number;
  index: number;
  value: number;
}

export interface DeleteInput {
  array: number[];
  capacity: number;
  index: number;
}

export interface UpdateInput {
  array: number[];
  capacity: number;
  index: number;
  value: number;
}
