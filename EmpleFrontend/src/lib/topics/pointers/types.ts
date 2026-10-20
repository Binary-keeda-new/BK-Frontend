export interface PointerState {
  variableValue: number;
  variableAddress: string;
  pointerValue: string | null;
  highlightKind: "none" | "active" | "dereference-read" | "dereference-write";
  readResult: number | null;
}

export interface DeclareInput {
  value: number;
}

export interface DereferenceReadInput {
  value: number;
  pointerValue: string | null;
}

export interface DereferenceWriteInput {
  value: number;
  pointerValue: string | null;
  newValue: number;
}

export type PointerAnyInput = DeclareInput | DereferenceReadInput | DereferenceWriteInput;
