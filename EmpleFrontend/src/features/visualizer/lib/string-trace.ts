import type { Language } from "@/features/visualizer/lib/topics";
import type { PipelineStage } from "@/features/visualizer/lib/content-types";
import { PRINT_VERB, PROGRAM_END, snapshot, pointer, stage, introStages } from "@/features/visualizer/lib/trace-helpers";

const chars = (s: string) => s.split("");

/* ----------------------------- Basic Operations: Length ----------------------------- */

const LENGTH_LINES: Record<Language, { enterMain: number; declare: number; init: number; cond: number; count: number; print: number; end: number }> = {
  c: { enterMain: 2, declare: 3, init: 4, cond: 5, count: 6, print: 8, end: 10 },
  cpp: { enterMain: 3, declare: 4, init: 5, cond: 6, count: 7, print: 9, end: 11 },
  java: { enterMain: 2, declare: 3, init: 4, cond: 5, count: 6, print: 8, end: 10 },
  python: { enterMain: 7, declare: 2, init: 3, cond: 4, count: 5, print: 6, end: 6 },
};

export const lengthCode: Record<Language, string> = {
  c: `#include <stdio.h>
int main() {
    char s[] = "emple";
    int len = 0;
    for (int i = 0; s[i] != '\\0'; i++) {
        len++;
    }
    printf("%d\\n", len);
    return 0;
}`,
  cpp: `#include <iostream>
using namespace std;
int main() {
    string s = "emple";
    int len = 0;
    for (int i = 0; i < s.length(); i++) {
        len++;
    }
    cout << len << endl;
    return 0;
}`,
  java: `public class Main {
    public static void main(String[] args) {
        String s = "emple";
        int len = 0;
        for (int i = 0; i < s.length(); i++) {
            len++;
        }
        System.out.println(len);
    }
}`,
  python: `def main():
    s = "emple"
    length = 0
    for ch in s:
        length += 1
    print(length)
main()`,
};

export function buildLengthTrace(lang: Language): PipelineStage[] {
  const L = LENGTH_LINES[lang];
  const s = "emple";
  const cs = chars(s);
  const stages: PipelineStage[] = [...introStages(lang, L.enterMain)];
  let len = 0;
  const done: number[] = [];
  const counter = () => ({ label: "len", value: len });

  stages.push(stage("Declare the string", `s = "${s}"`, L.declare, snapshot(cs, { counter: counter() })));
  stages.push(stage("Initialize len = 0", "A running character count starts at 0.", L.init, snapshot(cs, { counter: counter() })));

  for (let i = 0; i < cs.length; i++) {
    stages.push(stage(`Check i < ${cs.length}`, `i = ${i}: still inside the string, so the loop body runs.`, L.cond, snapshot(cs, { active: [i], done: [...done], counter: counter() })));
    len++;
    done.push(i);
    stages.push(stage("len++", `Character '${cs[i]}' is counted: len becomes ${len}.`, L.count, snapshot(cs, { active: [i], done: [...done], counter: counter() })));
  }

  stages.push(stage("Print the length", `${PRINT_VERB[lang]} the final count: ${len}.`, L.print, snapshot(cs, { done: [...done], counter: counter() }), String(len)));
  if (PROGRAM_END[lang]) {
    stages.push(stage("End of Program", PROGRAM_END[lang]!, L.end, snapshot(cs, { done: [...done], counter: counter() }), String(len)));
  }

  return stages;
}

/* ----------------------------- Basic Operations: Concatenation ----------------------------- */

const CONCAT_LINES: Record<Language, { enterMain: number; declare: number; init: number; cond: number; append: number; print: number; end: number }> = {
  c: { enterMain: 2, declare: 3, init: 5, cond: 6, append: 7, print: 9, end: 11 },
  cpp: { enterMain: 3, declare: 4, init: 5, cond: 6, append: 7, print: 9, end: 11 },
  java: { enterMain: 2, declare: 3, init: 4, cond: 5, append: 6, print: 8, end: 10 },
  python: { enterMain: 7, declare: 2, init: 3, cond: 4, append: 5, print: 6, end: 6 },
};

export const concatCode: Record<Language, string> = {
  c: `#include <stdio.h>
int main() {
    char result[20] = "Hello ";
    char s2[] = "World";
    int len = 6;
    for (int i = 0; s2[i] != '\\0'; i++) {
        result[len + i] = s2[i];
    }
    printf("%s\\n", result);
    return 0;
}`,
  cpp: `#include <iostream>
using namespace std;
int main() {
    string result = "Hello ";
    string s2 = "World";
    for (int i = 0; i < s2.length(); i++) {
        result += s2[i];
    }
    cout << result << endl;
    return 0;
}`,
  java: `public class Main {
    public static void main(String[] args) {
        String result = "Hello ";
        String s2 = "World";
        for (int i = 0; i < s2.length(); i++) {
            result += s2.charAt(i);
        }
        System.out.println(result);
    }
}`,
  python: `def main():
    result = "Hello "
    s2 = "World"
    for ch in s2:
        result += ch
    print(result)
main()`,
};

export function buildConcatTrace(lang: Language): PipelineStage[] {
  const L = CONCAT_LINES[lang];
  const s2 = "World";
  let result = "Hello ";
  const stages: PipelineStage[] = [...introStages(lang, L.enterMain)];

  stages.push(stage("Declare result and s2", `result = "${result}", s2 = "${s2}"`, L.declare, snapshot(chars(result))));
  stages.push(stage("Ready to append", `Each character of s2 will be copied onto the end of result, one at a time.`, L.init, snapshot(chars(result))));

  for (let i = 0; i < s2.length; i++) {
    stages.push(stage(`Check i < ${s2.length}`, `i = ${i}: still inside s2, so the loop body runs.`, L.cond, snapshot(chars(result), { active: [result.length] })));
    result += s2[i];
    stages.push(stage(`Append '${s2[i]}'`, `result becomes "${result}".`, L.append, snapshot(chars(result), { done: chars(result).map((_, j) => j) })));
  }

  stages.push(stage("Print the result", `${PRINT_VERB[lang]} the joined string: "${result}".`, L.print, snapshot(chars(result), { done: chars(result).map((_, i) => i) }), result));
  if (PROGRAM_END[lang]) {
    stages.push(stage("End of Program", PROGRAM_END[lang]!, L.end, snapshot(chars(result), { done: chars(result).map((_, i) => i) }), result));
  }

  return stages;
}

/* ----------------------------- Basic Operations: Character Access ----------------------------- */

const ACCESS_LINES: Record<Language, { enterMain: number; declare: number; cond: number; check: number; print: number; end: number }> = {
  c: { enterMain: 2, declare: 3, cond: 6, check: 7, print: 11, end: 13 },
  cpp: { enterMain: 3, declare: 4, cond: 7, check: 8, print: 12, end: 14 },
  java: { enterMain: 2, declare: 3, cond: 6, check: 7, print: 11, end: 13 },
  python: { enterMain: 9, declare: 2, cond: 5, check: 6, print: 8, end: 8 },
};

function accessCodeFor(lang: Language, target: number): string {
  if (lang === "c") {
    return `#include <stdio.h>
int main() {
    char s[] = "emple";
    int target = ${target};
    char result;
    for (int i = 0; s[i] != '\\0'; i++) {
        if (i == target) {
            result = s[i];
        }
    }
    printf("%c\\n", result);
    return 0;
}`;
  }
  if (lang === "cpp") {
    return `#include <iostream>
using namespace std;
int main() {
    string s = "emple";
    int target = ${target};
    char result;
    for (int i = 0; i < s.length(); i++) {
        if (i == target) {
            result = s[i];
        }
    }
    cout << result << endl;
    return 0;
}`;
  }
  if (lang === "java") {
    return `public class Main {
    public static void main(String[] args) {
        String s = "emple";
        int target = ${target};
        char result = ' ';
        for (int i = 0; i < s.length(); i++) {
            if (i == target) {
                result = s.charAt(i);
            }
        }
        System.out.println(result);
    }
}`;
  }
  return `def main():
    s = "emple"
    target = ${target}
    result = ""
    for i in range(len(s)):
        if i == target:
            result = s[i]
    print(result)
main()`;
}

export function accessCodeAll(target: number): Record<Language, string> {
  return { c: accessCodeFor("c", target), cpp: accessCodeFor("cpp", target), java: accessCodeFor("java", target), python: accessCodeFor("python", target) };
}

export const accessCode = accessCodeAll(1);

export function buildAccessTrace(lang: Language, rawTarget = 1): PipelineStage[] {
  const L = ACCESS_LINES[lang];
  const s = "emple";
  const cs = chars(s);
  const target = Math.max(0, Math.min(cs.length - 1, Math.round(rawTarget)));
  const stages: PipelineStage[] = [...introStages(lang, L.enterMain)];

  stages.push(stage("Declare s, target, result", `s = "${s}"; walking the string to reach index ${target}.`, L.declare, snapshot(cs)));

  for (let i = 0; i < cs.length; i++) {
    stages.push(stage(`Check i < ${cs.length}`, `i = ${i}: still inside the string, so the loop body runs.`, L.cond, snapshot(cs, { active: [i] })));
    if (i === target) {
      stages.push(stage(`i == ${target}`, `This is the target index, result captures '${cs[i]}'.`, L.check, snapshot(cs, { active: [i] })));
    } else {
      stages.push(stage(`i == ${target}? No`, `Not the target index yet, so result is left unchanged.`, L.check, snapshot(cs, { active: [i] })));
    }
  }

  stages.push(stage("Print the character", `${PRINT_VERB[lang]} the character found at index ${target}: '${s[target]}'.`, L.print, snapshot(cs, { active: [target] }), s[target]));
  if (PROGRAM_END[lang]) {
    stages.push(stage("End of Program", PROGRAM_END[lang]!, L.end, snapshot(cs, { active: [target] }), s[target]));
  }

  return stages;
}

/* ----------------------------- Basic Operations: Substring ----------------------------- */

const SUBSTRING_LINES: Record<Language, { enterMain: number; declare: number; cond: number; copy: number; print: number; end: number }> = {
  c: { enterMain: 2, declare: 3, cond: 6, copy: 7, print: 9, end: 11 },
  cpp: { enterMain: 3, declare: 4, cond: 7, copy: 8, print: 10, end: 12 },
  java: { enterMain: 2, declare: 3, cond: 6, copy: 7, print: 9, end: 11 },
  python: { enterMain: 8, declare: 2, cond: 5, copy: 6, print: 7, end: 7 },
};

export const substringCode: Record<Language, string> = {
  c: `#include <stdio.h>
int main() {
    char s[] = "emple";
    int start = 0, len = 5;
    char sub[6] = {0};
    for (int i = 0; i < len; i++) {
        sub[i] = s[start + i];
    }
    printf("%s\\n", sub);
    return 0;
}`,
  cpp: `#include <iostream>
using namespace std;
int main() {
    string s = "emple";
    int start = 0, len = 5;
    string sub = "";
    for (int i = 0; i < len; i++) {
        sub += s[start + i];
    }
    cout << sub << endl;
    return 0;
}`,
  java: `public class Main {
    public static void main(String[] args) {
        String s = "emple";
        int start = 0, len = 5;
        String sub = "";
        for (int i = 0; i < len; i++) {
            sub += s.charAt(start + i);
        }
        System.out.println(sub);
    }
}`,
  python: `def main():
    s = "emple"
    start, length = 0, 5
    sub = ""
    for i in range(length):
        sub += s[start + i]
    print(sub)
main()`,
};

export function buildSubstringTrace(lang: Language): PipelineStage[] {
  const L = SUBSTRING_LINES[lang];
  const s = "emple";
  const cs = chars(s);
  const start = 0;
  const len = 5;
  let sub = "";
  const stages: PipelineStage[] = [...introStages(lang, L.enterMain)];

  stages.push(stage("Declare s, start, len, sub", `s = "${s}"; extracting ${len} characters starting at index ${start}.`, L.declare, snapshot(cs)));

  for (let i = 0; i < len; i++) {
    const copiedSoFar = Array.from({ length: i }, (_, j) => start + j);
    stages.push(stage(`Check i < ${len}`, `i = ${i}: still within the requested length, so the loop body runs.`, L.cond, snapshot(cs, { active: [start + i], done: copiedSoFar })));
    sub += s[start + i];
    stages.push(stage(`sub += '${s[start + i]}'`, `sub becomes "${sub}".`, L.copy, snapshot(cs, { active: [start + i], done: copiedSoFar })));
  }

  stages.push(stage("Print the substring", `${PRINT_VERB[lang]} the extracted piece: "${sub}".`, L.print, snapshot(chars(sub), { done: chars(sub).map((_, i) => i) }), sub));
  if (PROGRAM_END[lang]) {
    stages.push(stage("End of Program", PROGRAM_END[lang]!, L.end, snapshot(chars(sub), { done: chars(sub).map((_, i) => i) }), sub));
  }

  return stages;
}

/* ----------------------------- Vowels in a String ----------------------------- */

const VOWELS_LINES: Record<Language, { enterMain: number; declare: number; init: number; cond: number; check: number; print: number; end: number }> = {
  c: { enterMain: 2, declare: 3, init: 4, cond: 5, check: 7, print: 11, end: 13 },
  cpp: { enterMain: 3, declare: 4, init: 5, cond: 6, check: 8, print: 12, end: 14 },
  java: { enterMain: 2, declare: 3, init: 4, cond: 5, check: 7, print: 11, end: 13 },
  python: { enterMain: 9, declare: 2, init: 3, cond: 4, check: 6, print: 8, end: 8 },
};

export const vowelsCode: Record<Language, string> = {
  c: `#include <stdio.h>
int main() {
    char s[] = "emple";
    int count = 0;
    for (int i = 0; s[i] != '\\0'; i++) {
        char c = s[i];
        if (c == 'a' || c == 'e' || c == 'i' || c == 'o' || c == 'u') {
            count++;
        }
    }
    printf("%d\\n", count);
    return 0;
}`,
  cpp: `#include <iostream>
using namespace std;
int main() {
    string s = "emple";
    int count = 0;
    for (int i = 0; i < s.length(); i++) {
        char c = s[i];
        if (c == 'a' || c == 'e' || c == 'i' || c == 'o' || c == 'u') {
            count++;
        }
    }
    cout << count << endl;
    return 0;
}`,
  java: `public class Main {
    public static void main(String[] args) {
        String s = "emple";
        int count = 0;
        for (int i = 0; i < s.length(); i++) {
            char c = s.charAt(i);
            if (c == 'a' || c == 'e' || c == 'i' || c == 'o' || c == 'u') {
                count++;
            }
        }
        System.out.println(count);
    }
}`,
  python: `def main():
    s = "emple"
    count = 0
    for i in range(len(s)):
        c = s[i]
        if c in "aeiou":
            count += 1
    print(count)
main()`,
};

const VOWELS = new Set(["a", "e", "i", "o", "u"]);

export function buildVowelsTrace(lang: Language): PipelineStage[] {
  const L = VOWELS_LINES[lang];
  const s = "emple";
  const cs = chars(s);
  const stages: PipelineStage[] = [...introStages(lang, L.enterMain)];
  let count = 0;
  const done: number[] = [];

  const vowelsFound: number[] = [];
  const counter = () => ({ label: "count", value: count });

  stages.push(stage("Declare the string", `s = "${s}"`, L.declare, snapshot(cs, { counter: counter() })));
  stages.push(stage("Initialize count = 0", "A running vowel count starts at 0.", L.init, snapshot(cs, { counter: counter() })));

  for (let i = 0; i < cs.length; i++) {
    stages.push(stage(`Check i < ${cs.length}`, `i = ${i}: within bounds, so the loop body runs.`, L.cond, snapshot(cs, { active: [i], done: [...done], marked: [...vowelsFound], counter: counter() })));
    const isVowel = VOWELS.has(cs[i].toLowerCase());
    if (isVowel) {
      count++;
      vowelsFound.push(i);
    }
    done.push(i);
    stages.push(
      stage(
        `'${cs[i]}' ${isVowel ? "is" : "is not"} a vowel`,
        isVowel ? `'${cs[i]}' is a vowel, so count increases to ${count}.` : `'${cs[i]}' is a consonant, so count stays at ${count}.`,
        L.check,
        snapshot(cs, { active: [i], done: [...done], marked: [...vowelsFound], counter: counter() })
      )
    );
  }

  stages.push(stage("Print the count", `${PRINT_VERB[lang]} the final count: ${count}.`, L.print, snapshot(cs, { done: [...done], marked: [...vowelsFound], counter: counter() }), String(count)));
  if (PROGRAM_END[lang]) {
    stages.push(stage("End of Program", PROGRAM_END[lang]!, L.end, snapshot(cs, { done: [...done], marked: [...vowelsFound], counter: counter() }), String(count)));
  }

  return stages;
}

/* ----------------------------- Palindrome Check ----------------------------- */

const PALINDROME_LINES: Record<Language, { enterMain: number; declare: number; init: number; flag: number; cond: number; compare: number; move: number; print: number; end: number }> = {
  c: { enterMain: 3, declare: 4, init: 5, flag: 6, cond: 7, compare: 8, move: 12, print: 15, end: 17 },
  cpp: { enterMain: 3, declare: 4, init: 5, flag: 6, cond: 7, compare: 8, move: 12, print: 15, end: 17 },
  java: { enterMain: 2, declare: 3, init: 4, flag: 5, cond: 6, compare: 7, move: 11, print: 14, end: 16 },
  python: { enterMain: 12, declare: 2, init: 3, flag: 4, cond: 5, compare: 6, move: 9, print: 11, end: 11 },
};

function palindromeCodeFor(lang: Language, sample: string): string {
  if (lang === "c") {
    return `#include <stdio.h>
#include <string.h>
int main() {
    char s[] = "${sample}";
    int left = 0, right = strlen(s) - 1;
    int isPalindrome = 1;
    while (left < right) {
        if (s[left] != s[right]) {
            isPalindrome = 0;
            break;
        }
        left++;
        right--;
    }
    printf("%d\\n", isPalindrome);
    return 0;
}`;
  }
  if (lang === "cpp") {
    return `#include <iostream>
using namespace std;
int main() {
    string s = "${sample}";
    int left = 0, right = s.length() - 1;
    bool isPalindrome = true;
    while (left < right) {
        if (s[left] != s[right]) {
            isPalindrome = false;
            break;
        }
        left++;
        right--;
    }
    cout << isPalindrome << endl;
    return 0;
}`;
  }
  if (lang === "java") {
    return `public class Main {
    public static void main(String[] args) {
        String s = "${sample}";
        int left = 0, right = s.length() - 1;
        boolean isPalindrome = true;
        while (left < right) {
            if (s.charAt(left) != s.charAt(right)) {
                isPalindrome = false;
                break;
            }
            left++;
            right--;
        }
        System.out.println(isPalindrome);
    }
}`;
  }
  return `def main():
    s = "${sample}"
    left, right = 0, len(s) - 1
    is_palindrome = True
    while left < right:
        if s[left] != s[right]:
            is_palindrome = False
            break
        left += 1
        right -= 1
    print(is_palindrome)
main()`;
}

export function palindromeCodeAll(sample: string): Record<Language, string> {
  return { c: palindromeCodeFor("c", sample), cpp: palindromeCodeFor("cpp", sample), java: palindromeCodeFor("java", sample), python: palindromeCodeFor("python", sample) };
}

export const palindromeCode = palindromeCodeAll("level");

export function buildPalindromeTrace(lang: Language, sample = "level"): PipelineStage[] {
  const L = PALINDROME_LINES[lang];
  const s = sample;
  const cs = chars(s);
  const stages: PipelineStage[] = [...introStages(lang, L.enterMain)];
  let left = 0;
  let right = cs.length - 1;
  let isPalindrome = true;

  stages.push(stage("Declare the string", `s = "${s}"`, L.declare, snapshot(cs)));
  stages.push(
    stage("Place two pointers", `left starts at index 0, right starts at the last index (${right}).`, L.init, snapshot(cs, { pointers: [pointer("left", left), pointer("right", right)] }))
  );
  stages.push(stage("Assume it's a palindrome", "isPalindrome starts true, until a mismatch proves otherwise.", L.flag, snapshot(cs, { pointers: [pointer("left", left), pointer("right", right)] })));

  while (left < right) {
    stages.push(
      stage("Check left < right", `left = ${left}, right = ${right}: left is still before right, so the loop body runs.`, L.cond, snapshot(cs, { pointers: [pointer("left", left), pointer("right", right)] }))
    );
    if (cs[left] !== cs[right]) {
      isPalindrome = false;
      stages.push(
        stage(`'${cs[left]}' != '${cs[right]}'`, `The characters at left and right don't match, so isPalindrome becomes false and the loop stops.`, L.compare, snapshot(cs, { active: [left, right] }))
      );
      break;
    }
    stages.push(
      stage(`'${cs[left]}' == '${cs[right]}'`, `The characters at left and right match, so the search continues inward.`, L.compare, snapshot(cs, { active: [left, right] }))
    );
    left++;
    right--;
    stages.push(stage("Move pointers inward", `left advances to ${left}, right retreats to ${right}.`, L.move, snapshot(cs, { pointers: left <= right ? [pointer("left", left), pointer("right", right)] : [] })));
  }

  if (left >= right) {
    stages.push(stage("Check left < right", `left = ${left}, right = ${right}: the pointers have met or crossed, so the loop ends.`, L.cond, snapshot(cs, { done: cs.map((_, i) => i) })));
  }
  stages.push(stage("Print the result", `${PRINT_VERB[lang]} the verdict: ${isPalindrome}.`, L.print, snapshot(cs, { done: cs.map((_, i) => i) }), String(isPalindrome)));
  if (PROGRAM_END[lang]) {
    stages.push(stage("End of Program", PROGRAM_END[lang]!, L.end, snapshot(cs, { done: cs.map((_, i) => i) }), String(isPalindrome)));
  }

  return stages;
}

/* ----------------------------- Anagram Check ----------------------------- */

const ANAGRAM_LINES: Record<Language, { enterMain: number; declare: number; freqInit: number; cond: number; count: number; check: number; print: number; end: number }> = {
  c: { enterMain: 3, declare: 4, freqInit: 6, cond: 8, count: 9, check: 13, print: 16, end: 18 },
  cpp: { enterMain: 3, declare: 4, freqInit: 6, cond: 7, count: 8, check: 12, print: 15, end: 17 },
  java: { enterMain: 2, declare: 3, freqInit: 5, cond: 6, count: 7, check: 11, print: 14, end: 16 },
  python: { enterMain: 10, declare: 2, freqInit: 4, cond: 5, count: 6, check: 8, print: 9, end: 9 },
};

export const anagramCode: Record<Language, string> = {
  c: `#include <stdio.h>
#include <string.h>
int main() {
    char s1[] = "listen";
    char s2[] = "silent";
    int freq[26] = {0};
    int n = strlen(s1);
    for (int i = 0; i < n; i++) {
        freq[s1[i] - 'a']++;
        freq[s2[i] - 'a']--;
    }
    int isAnagram = 1;
    for (int i = 0; i < 26; i++) {
        if (freq[i] != 0) isAnagram = 0;
    }
    printf("%d\\n", isAnagram);
    return 0;
}`,
  cpp: `#include <iostream>
using namespace std;
int main() {
    string s1 = "listen";
    string s2 = "silent";
    int freq[26] = {0};
    for (int i = 0; i < s1.length(); i++) {
        freq[s1[i] - 'a']++;
        freq[s2[i] - 'a']--;
    }
    bool isAnagram = true;
    for (int i = 0; i < 26; i++) {
        if (freq[i] != 0) isAnagram = false;
    }
    cout << isAnagram << endl;
    return 0;
}`,
  java: `public class Main {
    public static void main(String[] args) {
        String s1 = "listen";
        String s2 = "silent";
        int[] freq = new int[26];
        for (int i = 0; i < s1.length(); i++) {
            freq[s1.charAt(i) - 'a']++;
            freq[s2.charAt(i) - 'a']--;
        }
        boolean isAnagram = true;
        for (int i = 0; i < 26; i++) {
            if (freq[i] != 0) isAnagram = false;
        }
        System.out.println(isAnagram);
    }
}`,
  python: `def main():
    s1 = "listen"
    s2 = "silent"
    freq = [0] * 26
    for i in range(len(s1)):
        freq[ord(s1[i]) - ord('a')] += 1
        freq[ord(s2[i]) - ord('a')] -= 1
    is_anagram = all(f == 0 for f in freq)
    print(is_anagram)
main()`,
};

export function buildAnagramTrace(lang: Language): PipelineStage[] {
  const L = ANAGRAM_LINES[lang];
  const s1 = "listen";
  const s2 = "silent";
  const freq = new Array(26).fill(0);
  const stages: PipelineStage[] = [...introStages(lang, L.enterMain)];

  stages.push(stage("Declare the strings", `s1 = "${s1}", s2 = "${s2}"`, L.declare, snapshot(freq)));
  stages.push(stage("Initialize a 26-slot frequency table", "One slot per letter of the alphabet, all starting at 0.", L.freqInit, snapshot(freq)));

  for (let i = 0; i < s1.length; i++) {
    const idx1 = s1.charCodeAt(i) - 97;
    const idx2 = s2.charCodeAt(i) - 97;
    stages.push(stage(`Check i < ${s1.length}`, `i = ${i}: within bounds, so the loop body runs.`, L.cond, snapshot(freq, { active: [idx1, idx2] })));
    freq[idx1]++;
    freq[idx2]--;
    stages.push(
      stage(
        `freq['${s1[i]}']++, freq['${s2[i]}']--`,
        `s1[${i}] = '${s1[i]}' increments its slot; s2[${i}] = '${s2[i]}' decrements its slot.`,
        L.count,
        snapshot(freq, { active: [idx1, idx2] })
      )
    );
  }

  const isAnagram = freq.every((f) => f === 0);
  stages.push(
    stage(
      "Check every slot is 0",
      isAnagram
        ? "Every slot in the frequency table is back to 0, s1 and s2 use exactly the same letters, the same number of times."
        : "At least one slot is non-zero, s1 and s2 don't use the same letters the same number of times.",
      L.check,
      snapshot(freq, { done: freq.map((_, i) => i) })
    )
  );
  stages.push(stage("Print the result", `${PRINT_VERB[lang]} the verdict: ${isAnagram}.`, L.print, snapshot(freq, { done: freq.map((_, i) => i) }), String(isAnagram)));
  if (PROGRAM_END[lang]) {
    stages.push(stage("End of Program", PROGRAM_END[lang]!, L.end, snapshot(freq, { done: freq.map((_, i) => i) }), String(isAnagram)));
  }

  return stages;
}

/* ----------------------------- Reverse a String ----------------------------- */

const REVERSE_STRING_LINES: Record<Language, { enterMain: number; declare: number; init: number; cond: number; swap: number; move: number; print: number; end: number }> = {
  c: { enterMain: 3, declare: 4, init: 5, cond: 6, swap: 7, move: 10, print: 13, end: 15 },
  cpp: { enterMain: 3, declare: 4, init: 5, cond: 6, swap: 7, move: 10, print: 13, end: 15 },
  java: { enterMain: 2, declare: 3, init: 4, cond: 5, swap: 6, move: 9, print: 12, end: 14 },
  python: { enterMain: 9, declare: 2, init: 3, cond: 4, swap: 5, move: 6, print: 8, end: 8 },
};

export const reverseStringCode: Record<Language, string> = {
  c: `#include <stdio.h>
#include <string.h>
int main() {
    char s[] = "emple";
    int left = 0, right = strlen(s) - 1;
    while (left < right) {
        char temp = s[left];
        s[left] = s[right];
        s[right] = temp;
        left++;
        right--;
    }
    printf("%s\\n", s);
    return 0;
}`,
  cpp: `#include <iostream>
using namespace std;
int main() {
    string s = "emple";
    int left = 0, right = s.length() - 1;
    while (left < right) {
        char temp = s[left];
        s[left] = s[right];
        s[right] = temp;
        left++;
        right--;
    }
    cout << s << endl;
    return 0;
}`,
  java: `public class Main {
    public static void main(String[] args) {
        char[] s = "emple".toCharArray();
        int left = 0, right = s.length - 1;
        while (left < right) {
            char temp = s[left];
            s[left] = s[right];
            s[right] = temp;
            left++;
            right--;
        }
        System.out.println(new String(s));
    }
}`,
  python: `def main():
    s = list("emple")
    left, right = 0, len(s) - 1
    while left < right:
        s[left], s[right] = s[right], s[left]
        left += 1
        right -= 1
    print(''.join(s))
main()`,
};

export function buildReverseStringTrace(lang: Language): PipelineStage[] {
  const L = REVERSE_STRING_LINES[lang];
  const s = "emple";
  const cs = chars(s);
  const stages: PipelineStage[] = [...introStages(lang, L.enterMain)];
  let left = 0;
  let right = cs.length - 1;

  stages.push(stage("Declare the string", `s = "${s}"`, L.declare, snapshot(cs)));
  stages.push(
    stage("Place two pointers", `left starts at index 0, right starts at the last index (${right}).`, L.init, snapshot(cs, { pointers: [pointer("left", left), pointer("right", right)] }))
  );

  while (left < right) {
    stages.push(
      stage("Check left < right", `left = ${left}, right = ${right}: left is still before right, so the loop body runs.`, L.cond, snapshot(cs, { pointers: [pointer("left", left), pointer("right", right)] }))
    );
    const before = cs.join("");
    const tmp = cs[left];
    cs[left] = cs[right];
    cs[right] = tmp;
    stages.push(
      stage(`Swap index ${left} and ${right}`, `"${before}" becomes "${cs.join("")}", the characters at left and right trade places.`, L.swap, snapshot(cs, { active: [left, right] }))
    );
    left++;
    right--;
    stages.push(stage("Move pointers inward", `left advances to ${left}, right retreats to ${right}.`, L.move, snapshot(cs, { pointers: left <= right ? [pointer("left", left), pointer("right", right)] : [] })));
  }

  stages.push(stage("Check left < right", `left = ${left}, right = ${right}: the pointers have met or crossed, so the loop ends.`, L.cond, snapshot(cs, { done: cs.map((_, i) => i) })));
  stages.push(stage("Print the reversed string", `${PRINT_VERB[lang]} the final string: "${cs.join("")}".`, L.print, snapshot(cs, { done: cs.map((_, i) => i) }), cs.join("")));
  if (PROGRAM_END[lang]) {
    stages.push(stage("End of Program", PROGRAM_END[lang]!, L.end, snapshot(cs, { done: cs.map((_, i) => i) }), cs.join("")));
  }

  return stages;
}
