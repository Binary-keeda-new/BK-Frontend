export interface ToggleBitsState {
  original: number;
  bits: number;
  l: number;
  r: number;
  mask: number | null;
  result: number | null;
  stage: "before" | "mask-built" | "after";
}

export interface ToggleBitsInput {
  value: number;
  l: number;
  r: number;
}
