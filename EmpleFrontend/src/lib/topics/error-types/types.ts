export type ErrorKind = "syntax" | "runtime" | "logical";

export interface ErrorExampleState {
  errorKind: ErrorKind;
  revealedOutputLines: string[];
  isErrorState: boolean;
}
