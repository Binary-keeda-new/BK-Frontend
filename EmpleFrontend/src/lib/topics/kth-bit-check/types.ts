export interface KthBitState {
  value: number;
  bits: number;
  k: number;
  shifted: number | null;
  isSet: boolean | null;
}

export interface KthBitInput {
  value: number;
  k: number;
}
