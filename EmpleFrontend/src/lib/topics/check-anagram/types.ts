export interface AnagramState {
  wordA: string;
  wordB: string;
  counts: Record<string, number>;
  activeChar: string | null;
  activeSource: "a" | "b" | null;
  isAnagram: boolean | null;
}

export interface AnagramInput {
  wordA: string;
  wordB: string;
}
