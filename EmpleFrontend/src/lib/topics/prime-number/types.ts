export interface PrimeDivisorCheck {
  divisor: number;
  dividesEvenly: boolean;
}

export interface PrimeState {
  number: number;
  divisor: number | null;
  checkedDivisors: PrimeDivisorCheck[];
  isPrime: boolean | null;
}

export interface PrimeInput {
  number: number;
}
