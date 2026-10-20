export interface PalindromicPartitioningState {
  s: string;
  isPalin: (boolean | null)[][];
  cuts: (number | null)[];
  phase: "palindrome-check" | "cuts" | "done";
  activeCell: [number, number] | null;
  activeIndex: number | null;
}

export interface PalindromicPartitioningInput {
  s: string;
}
