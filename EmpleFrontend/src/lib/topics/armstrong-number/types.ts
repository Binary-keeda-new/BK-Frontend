export interface ArmstrongState {
  number: number;
  digits: number[];
  power: number;
  computedTerms: number[];
  sum: number;
  isArmstrong: boolean | null;
}

export interface ArmstrongInput {
  number: number;
}
