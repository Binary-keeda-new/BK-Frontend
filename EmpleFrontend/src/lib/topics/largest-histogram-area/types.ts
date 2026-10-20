export interface HistStackItem {
  id: number;
  index: number;
  height: number;
}

export interface HistogramState {
  heights: number[];
  index: number | null;
  stack: HistStackItem[];
  maxArea: number;
  bestRange: [number, number] | null;
  bestHeight: number | null;
  highlightId: number | null;
  kind: "none" | "active" | "new" | "removed";
}

export interface HistogramInput {
  heights: number[];
}
