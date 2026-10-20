import type { ExecutionStep, ExecutionTrace, OperationDef } from "@/lib/engine/types";
import type { GroupAnagramsState, GroupAnagramsInput } from "./types";

function canonicalKey(word: string): string {
  return word.toLowerCase().split("").sort().join("");
}

function step(
  words: string[],
  currentIndex: number | null,
  currentKey: string | null,
  groupsMap: Map<string, string[]>,
  tag: string,
  explanation: string,
  isFinal = false
): ExecutionStep<GroupAnagramsState> {
  const groups = [...groupsMap.entries()].map(([key, ws]) => ({ key, words: [...ws] }));
  return { state: { words: [...words], currentIndex, currentKey, groups }, tag, explanation, isFinal };
}

export function runGroupAnagrams(input: GroupAnagramsInput): ExecutionTrace<GroupAnagramsState> {
  const words = input.words;
  const steps: ExecutionStep<GroupAnagramsState>[] = [];
  const groups = new Map<string, string[]>();

  steps.push(step(words, null, null, groups, "start", `Group ${words.length} words by their sorted-letter signature.`));

  for (let i = 0; i < words.length; i++) {
    const key = canonicalKey(words[i]);
    steps.push(step(words, i, key, groups, "compute-key", `"${words[i]}" → signature "${key}".`));
    const isNew = !groups.has(key);
    if (isNew) groups.set(key, []);
    groups.get(key)!.push(words[i]);
    steps.push(step(words, i, key, groups, isNew ? "new-bucket" : "join-bucket", isNew ? `New bucket for signature "${key}".` : `Joins the existing "${key}" bucket.`));
  }

  steps.push(step(words, null, null, groups, "done", `Formed ${groups.size} group(s).`, true));
  return { operationLabel: "Group Anagrams", steps };
}

export const groupAnagramsOperation: OperationDef<GroupAnagramsInput, GroupAnagramsState> = {
  id: "group-anagrams",
  label: "Group Anagrams",
  description: "Bucket a list of words so every group contains only words that are anagrams of each other, using each word's sorted-letter signature as a hash-map key.",
  run: runGroupAnagrams,
  complexity: { time: { single: "O(n · k log k) — n words, k = max word length (sorting each word)" }, space: "O(n · k)" },
  sourceByLanguage: {
    cpp: {
      code: `unordered_map<string, vector<string>> groupAnagrams(vector<string>& words) {
    unordered_map<string, vector<string>> groups;
    for (string& w : words) {
        string key = w;
        sort(key.begin(), key.end());
        groups[key].push_back(w);
    }
    return groups;
}`,
      lineMap: { start: 1, "compute-key": 5, "new-bucket": 6, "join-bucket": 6, done: 8 },
    },
    python: {
      code: `def group_anagrams(words):
    groups = {}
    for w in words:
        key = "".join(sorted(w.lower()))
        groups.setdefault(key, []).append(w)
    return groups`,
      lineMap: { start: 1, "compute-key": 4, "new-bucket": 5, "join-bucket": 5, done: 6 },
    },
    java: {
      code: `Map<String, List<String>> groupAnagrams(String[] words) {
    Map<String, List<String>> groups = new HashMap<>();
    for (String w : words) {
        char[] chars = w.toCharArray();
        Arrays.sort(chars);
        String key = new String(chars);
        groups.computeIfAbsent(key, k -> new ArrayList<>()).add(w);
    }
    return groups;
}`,
      lineMap: { start: 1, "compute-key": 6, "new-bucket": 7, "join-bucket": 7, done: 9 },
    },
    c: {
      code: `/* conceptual: a hash table keyed by sorted characters */
void groupAnagrams(char* words[], int n) {
    for (int i = 0; i < n; i++) {
        char key[32];
        strcpy(key, words[i]);
        qsort(key, strlen(key), 1, cmpChar);
        hashTableAppend(key, words[i]);
    }
}`,
      lineMap: { start: 2, "compute-key": 6, "new-bucket": 7, "join-bucket": 7, done: 9 },
    },
  },
};
