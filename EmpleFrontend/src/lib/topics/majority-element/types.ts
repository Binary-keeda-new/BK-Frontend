export interface MajorityElementState {
  array: number[];
  currentIndex: number | null;
  candidate: number | null;
  count: number;
  verified: boolean;
  actualCount: number | null;
  hasMajority: boolean | null;
}

export interface MajorityElementInput {
  array: number[];
}
