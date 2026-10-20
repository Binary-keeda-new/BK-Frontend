export interface ProgramFlowVariable {
  name: string;
  value: number;
}

export interface ProgramFlowState {
  output: string[];
  variables: ProgramFlowVariable[];
  activeVar: string | null;
}
