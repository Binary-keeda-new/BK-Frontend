import type { ExecutionStep, ExecutionTrace, OperationDef } from "@/lib/engine/types";
import type { VowelsState, VowelsInput, FoundVowel } from "./types";

const VOWELS = new Set(["a", "e", "i", "o", "u"]);

function step(
  chars: string[],
  currentIndex: number | null,
  isVowel: boolean | null,
  foundVowels: FoundVowel[],
  tag: string,
  explanation: string,
  isFinal = false
): ExecutionStep<VowelsState> {
  return { state: { chars: [...chars], currentIndex, isVowel, foundVowels: [...foundVowels] }, tag, explanation, isFinal };
}

export function runFindVowels(input: VowelsInput): ExecutionTrace<VowelsState> {
  const chars = input.text.split("");
  const steps: ExecutionStep<VowelsState>[] = [];

  if (chars.length === 0) {
    steps.push(step([], null, null, [], "done", "The string is empty — there's nothing to scan.", true));
    return { operationLabel: "Find Vowels", steps };
  }

  steps.push(step(chars, null, null, [], "start", `Scanning "${input.text}" character by character.`));

  const found: FoundVowel[] = [];
  for (let i = 0; i < chars.length; i++) {
    const ch = chars[i];
    const isVowel = VOWELS.has(ch.toLowerCase());
    steps.push(
      step(chars, i, isVowel, found, "check", `Checking index ${i} ('${ch}'): ${isVowel ? "it's a vowel." : "not a vowel — skip."}`)
    );
    if (isVowel) {
      found.push({ char: ch, index: i });
      steps.push(step(chars, i, isVowel, found, "found", `'${ch}' at index ${i} is a vowel — record it.`));
    }
  }

  const summary =
    found.length === 0 ? "No vowels found." : `Vowels found: ${found.map((f) => `'${f.char}'`).join(", ")} (${found.length} total).`;
  steps.push(step(chars, null, null, found, "done", `Scan complete. ${summary}`, true));

  return { operationLabel: "Find Vowels", steps };
}

export const vowelsOperation: OperationDef<VowelsInput, VowelsState> = {
  id: "find-vowels",
  label: "Find Vowels",
  description: "Scan a string character by character, checking each one (case-insensitively) against a, e, i, o, u.",
  run: runFindVowels,
  complexity: {
    time: { single: "O(n) — one check per character" },
    space: "O(k) to store the k vowels found, O(1) if only counting",
  },
  sourceByLanguage: {
    cpp: {
      code: `#include <iostream>
#include <string>
#include <cctype>
using namespace std;

void printVowels(string text);

int main() {
    string text = "Hello World";
    printVowels(text);
    cout << endl;
    return 0;
}

void printVowels(string text) {
    for (int i = 0; i < (int)text.size(); i++) {
        char c = tolower(text[i]);
        if (c == 'a' || c == 'e' || c == 'i' || c == 'o' || c == 'u') {
            cout << text[i] << " ";
        }
    }
}`,
      lineMap: { start: 8, check: 18, found: 19, done: 21 },
    },
    python: {
      code: `def print_vowels(text):
    vowels = set("aeiou")
    for i, ch in enumerate(text):
        if ch.lower() in vowels:
            print(ch, end=" ")`,
      lineMap: { start: 1, check: 4, found: 5, done: 5 },
    },
    java: {
      code: `public class Main {
    public static void main(String[] args) {
        String text = "Hello World";
        printVowels(text);
        System.out.println();
    }

    static void printVowels(String text) {
        for (int i = 0; i < text.length(); i++) {
            char c = Character.toLowerCase(text.charAt(i));
            if (c == 'a' || c == 'e' || c == 'i' || c == 'o' || c == 'u') {
                System.out.print(text.charAt(i) + " ");
            }
        }
    }
}`,
      lineMap: { start: 2, check: 11, found: 12, done: 14 },
    },
    c: {
      code: `#include <stdio.h>
#include <ctype.h>

void printVowels(const char* text);

int main() {
    const char* text = "Hello World";
    printVowels(text);
    printf("\\n");
    return 0;
}

void printVowels(const char* text) {
    for (int i = 0; text[i] != '\\0'; i++) {
        char c = tolower(text[i]);
        if (c == 'a' || c == 'e' || c == 'i' || c == 'o' || c == 'u') {
            printf("%c ", text[i]);
        }
    }
}`,
      lineMap: { start: 6, check: 16, found: 17, done: 19 },
    },
  },
};
