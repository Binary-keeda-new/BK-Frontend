export interface SpanStackItem {
  id: number;
  index: number;
  price: number;
}

export interface StockSpanState {
  prices: number[];
  index: number | null;
  stack: SpanStackItem[];
  spans: (number | null)[];
  highlightId: number | null;
  kind: "none" | "active" | "new" | "removed";
}

export interface StockSpanInput {
  prices: number[];
}
