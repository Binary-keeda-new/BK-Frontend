export interface SwitchCaseState {
  value: number;
  checkedCases: number[];
  matchedCase: number | "default" | null;
  output: string | null;
}

export interface SwitchCaseInput {
  value: number;
}
