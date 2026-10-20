export interface FoundVowel {
  char: string;
  index: number;
}

export interface VowelsState {
  chars: string[];
  currentIndex: number | null;
  isVowel: boolean | null;
  foundVowels: FoundVowel[];
}

export interface VowelsInput {
  text: string;
}
