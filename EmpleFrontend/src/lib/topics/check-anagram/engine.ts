import type { ExecutionStep, ExecutionTrace, OperationDef } from "@/lib/engine/types";
import type { AnagramState, AnagramInput } from "./types";

function step(
  wordA: string,
  wordB: string,
  counts: Record<string, number>,
  activeChar: string | null,
  activeSource: "a" | "b" | null,
  isAnagram: boolean | null,
  tag: string,
  explanation: string,
  isFinal = false
): ExecutionStep<AnagramState> {
  return { state: { wordA, wordB, counts: { ...counts }, activeChar, activeSource, isAnagram }, tag, explanation, isFinal };
}

export function runCheckAnagram(input: AnagramInput): ExecutionTrace<AnagramState> {
  const a = input.wordA.toLowerCase();
  const b = input.wordB.toLowerCase();
  const steps: ExecutionStep<AnagramState>[] = [];
  const counts: Record<string, number> = {};

  if (a.length !== b.length) {
    steps.push(step(a, b, counts, null, null, false, "length-mismatch", `"${a}" has ${a.length} letters but "${b}" has ${b.length} — different lengths can never be anagrams.`, true));
    return { operationLabel: "Check for Anagram", steps };
  }

  steps.push(step(a, b, counts, null, null, null, "start", `Comparing "${a}" and "${b}" — count each letter in "${a}", then subtract letters from "${b}".`));

  for (const ch of a) {
    counts[ch] = (counts[ch] ?? 0) + 1;
    steps.push(step(a, b, counts, ch, "a", null, "count-a", `Counted '${ch}' from "${a}": now ${counts[ch]}.`));
  }

  for (const ch of b) {
    counts[ch] = (counts[ch] ?? 0) - 1;
    if (counts[ch] < 0) {
      steps.push(step(a, b, counts, ch, "b", false, "mismatch", `'${ch}' from "${b}" has no matching letter left in "${a}" — not an anagram.`, true));
      return { operationLabel: "Check for Anagram", steps };
    }
    steps.push(step(a, b, counts, ch, "b", null, "count-b", `Subtracted '${ch}' using "${b}": now ${counts[ch]}.`));
  }

  const allZero = Object.values(counts).every((c) => c === 0);
  steps.push(step(a, b, counts, null, null, allZero, "done", allZero ? `Every count returned to zero — "${a}" and "${b}" are anagrams.` : `Some counts are nonzero — not an anagram.`, true));
  return { operationLabel: "Check for Anagram", steps };
}

export const checkAnagramOperation: OperationDef<AnagramInput, AnagramState> = {
  id: "check-anagram",
  label: "Check for Anagram",
  description: "Determine whether two strings are anagrams (same letters, rearranged) by counting character frequencies and comparing them. Case-insensitive.",
  run: runCheckAnagram,
  complexity: { time: { single: "O(n)" }, space: "O(1) — at most 26 lowercase letters tracked" },
  sourceByLanguage: {
    cpp: {
      code: `bool isAnagram(string a, string b) {
    if (a.size() != b.size()) return false;
    int count[26] = {0};
    for (char c : a) count[c - 'a']++;
    for (char c : b) {
        count[c - 'a']--;
        if (count[c - 'a'] < 0) return false;
    }
    return true;
}`,
      lineMap: { start: 2, "count-a": 4, "count-b": 6, mismatch: 7, done: 9 },
    },
    python: {
      code: `def is_anagram(a, b):
    if len(a) != len(b):
        return False
    counts = {}
    for ch in a:
        counts[ch] = counts.get(ch, 0) + 1
    for ch in b:
        counts[ch] = counts.get(ch, 0) - 1
        if counts[ch] < 0:
            return False
    return True`,
      lineMap: { start: 2, "count-a": 6, "count-b": 8, mismatch: 10, done: 11 },
    },
    java: {
      code: `boolean isAnagram(String a, String b) {
    if (a.length() != b.length()) return false;
    int[] count = new int[26];
    for (char c : a.toCharArray()) count[c - 'a']++;
    for (char c : b.toCharArray()) {
        count[c - 'a']--;
        if (count[c - 'a'] < 0) return false;
    }
    return true;
}`,
      lineMap: { start: 2, "count-a": 4, "count-b": 6, mismatch: 7, done: 9 },
    },
    c: {
      code: `int isAnagram(const char* a, const char* b) {
    if (strlen(a) != strlen(b)) return 0;
    int count[26] = {0};
    for (int i = 0; a[i]; i++) count[a[i] - 'a']++;
    for (int i = 0; b[i]; i++) {
        count[b[i] - 'a']--;
        if (count[b[i] - 'a'] < 0) return 0;
    }
    return 1;
}`,
      lineMap: { start: 2, "count-a": 4, "count-b": 6, mismatch: 7, done: 9 },
    },
  },
};
