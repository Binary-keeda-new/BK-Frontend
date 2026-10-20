export interface GroupAnagramsState {
  words: string[];
  currentIndex: number | null;
  currentKey: string | null;
  groups: { key: string; words: string[] }[];
}

export interface GroupAnagramsInput {
  words: string[];
}
