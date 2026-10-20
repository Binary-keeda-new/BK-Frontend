export interface ParenStackItem {
  id: number;
  char: string;
}

export interface ValidParenState {
  input: string;
  index: number | null;
  stack: ParenStackItem[];
  highlightId: number | null;
  kind: "none" | "active" | "new" | "removed" | "error";
  isValid: boolean | null;
}

export interface ValidParenInput {
  text: string;
}
