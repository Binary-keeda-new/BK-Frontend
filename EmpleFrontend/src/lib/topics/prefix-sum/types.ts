export interface PrefixSumState {
  array: number[];
  prefix: number[];
  activeIndex: number | null;
  queryRange: [number, number] | null;
  queryResult: number | null;
}

export interface BuildInput {
  array: number[];
}

export interface QueryInput {
  array: number[];
  prefix: number[];
  left: number;
  right: number;
}
