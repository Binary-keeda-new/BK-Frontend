export interface StringState {
  chars: string[];
  highlight: number[];
  highlightKind: "none" | "active" | "shift" | "new" | "removed";
  resultChar?: string;
}

export interface AccessInput {
  chars: string[];
  index: number;
}

export interface InsertInput {
  chars: string[];
  index: number;
  char: string;
}

export interface UpdateInput {
  chars: string[];
  index: number;
  char: string;
}

export interface DeleteInput {
  chars: string[];
  index: number;
}
