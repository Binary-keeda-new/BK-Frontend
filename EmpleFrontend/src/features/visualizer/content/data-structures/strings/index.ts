import type { TopicContent } from "@/features/visualizer/lib/content-types";
import { stringsAllOperationsContent } from "./all-operations";
import { vowelsInStringContent } from "./vowels-in-string";
import { palindromeContent } from "./palindrome";
import { anagramContent } from "./anagram";
import { reverseStringContent } from "./reverse-string";

export const stringsContent: Partial<Record<string, TopicContent>> = {
  "all-operations": stringsAllOperationsContent,
  "vowels-in-string": vowelsInStringContent,
  palindrome: palindromeContent,
  anagram: anagramContent,
  "reverse-string": reverseStringContent,
};
