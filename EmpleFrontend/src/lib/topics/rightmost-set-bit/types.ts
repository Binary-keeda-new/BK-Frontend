export interface RightmostSetBitState {
  value: number;
  bits: number;
  negated: number;
  result: number;
  stage: "original" | "negated" | "result";
}

export interface RightmostSetBitInput {
  value: number;
}
