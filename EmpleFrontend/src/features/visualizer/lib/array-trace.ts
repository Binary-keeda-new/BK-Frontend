import type { Language } from "@/features/visualizer/lib/topics";
import type { PipelineStage } from "@/features/visualizer/lib/content-types";
import { PRINT_VERB, PROGRAM_END, snapshot, pointer, stage, introStages } from "@/features/visualizer/lib/trace-helpers";

/* ----------------------------- Traversal ----------------------------- */

const TRAVERSAL_LINES: Record<Language, { enterMain: number; declare: number; cond: number; body: number; end: number }> = {
  c: { enterMain: 2, declare: 3, cond: 4, body: 5, end: 8 },
  cpp: { enterMain: 3, declare: 4, cond: 5, body: 6, end: 9 },
  java: { enterMain: 2, declare: 3, cond: 4, body: 5, end: 8 },
  python: { enterMain: 5, declare: 2, cond: 3, body: 4, end: 4 },
};

export const traversalCode: Record<Language, string> = {
  c: `#include <stdio.h>
int main() {
    int arr[5] = {4, 2, 7, 1, 9};
    for (int i = 0; i < 5; i++) {
        printf("%d\\n", arr[i]);
    }
    return 0;
}`,
  cpp: `#include <iostream>
using namespace std;
int main() {
    int arr[5] = {4, 2, 7, 1, 9};
    for (int i = 0; i < 5; i++) {
        cout << arr[i] << endl;
    }
    return 0;
}`,
  java: `public class Main {
    public static void main(String[] args) {
        int[] arr = {4, 2, 7, 1, 9};
        for (int i = 0; i < arr.length; i++) {
            System.out.println(arr[i]);
        }
    }
}`,
  python: `def main():
    arr = [4, 2, 7, 1, 9]
    for i in range(len(arr)):
        print(arr[i])
main()`,
};

export function buildTraversalTrace(lang: Language): PipelineStage[] {
  const L = TRAVERSAL_LINES[lang];
  const arr = [4, 2, 7, 1, 9];
  const stages: PipelineStage[] = [...introStages(lang, L.enterMain)];
  const printed: string[] = [];
  const done: number[] = [];

  stages.push(stage("Declare the array", `arr holds ${arr.length} elements, indexed 0 to ${arr.length - 1}.`, L.declare, snapshot(arr)));

  for (let i = 0; i < arr.length; i++) {
    stages.push(
      stage(`Check i < ${arr.length}`, `i = ${i}: ${i} < ${arr.length} is true, so the loop body runs.`, L.cond, snapshot(arr, { active: [i], done: [...done] }))
    );
    printed.push(String(arr[i]));
    done.push(i);
    stages.push(
      stage(`Visit arr[${i}] = ${arr[i]}`, `${PRINT_VERB[lang]} arr[${i}], which is ${arr[i]}.`, L.body, snapshot(arr, { active: [i], done: [...done] }), printed.join(" "))
    );
  }

  stages.push(
    stage(`Check i < ${arr.length}`, `i = ${arr.length}: ${arr.length} < ${arr.length} is false, so the loop ends.`, L.cond, snapshot(arr, { done: [...done] }))
  );
  stages.push(stage("Traversal complete", "Every element has been visited exactly once.", L.end, snapshot(arr, { done: [...done] })));

  return stages;
}

/* ----------------------------- Sum of Array ----------------------------- */

const SUM_LINES: Record<Language, { enterMain: number; declare: number; init: number; cond: number; body: number; print: number; end: number }> = {
  c: { enterMain: 2, declare: 3, init: 4, cond: 5, body: 6, print: 8, end: 10 },
  cpp: { enterMain: 3, declare: 4, init: 5, cond: 6, body: 7, print: 9, end: 11 },
  java: { enterMain: 2, declare: 3, init: 4, cond: 5, body: 6, print: 8, end: 10 },
  python: { enterMain: 7, declare: 2, init: 3, cond: 4, body: 5, print: 6, end: 6 },
};

export const sumCode: Record<Language, string> = {
  c: `#include <stdio.h>
int main() {
    int arr[5] = {4, 2, 7, 1, 9};
    int sum = 0;
    for (int i = 0; i < 5; i++) {
        sum = sum + arr[i];
    }
    printf("%d\\n", sum);
    return 0;
}`,
  cpp: `#include <iostream>
using namespace std;
int main() {
    int arr[5] = {4, 2, 7, 1, 9};
    int sum = 0;
    for (int i = 0; i < 5; i++) {
        sum = sum + arr[i];
    }
    cout << sum << endl;
    return 0;
}`,
  java: `public class Main {
    public static void main(String[] args) {
        int[] arr = {4, 2, 7, 1, 9};
        int sum = 0;
        for (int i = 0; i < arr.length; i++) {
            sum = sum + arr[i];
        }
        System.out.println(sum);
    }
}`,
  python: `def main():
    arr = [4, 2, 7, 1, 9]
    total = 0
    for i in range(len(arr)):
        total = total + arr[i]
    print(total)
main()`,
};

export function buildSumTrace(lang: Language): PipelineStage[] {
  const L = SUM_LINES[lang];
  const arr = [4, 2, 7, 1, 9];
  const stages: PipelineStage[] = [...introStages(lang, L.enterMain)];
  let sum = 0;
  const done: number[] = [];
  const counter = () => ({ label: "sum", value: sum });

  stages.push(stage("Declare the array", `arr = [${arr.join(", ")}]`, L.declare, snapshot(arr)));
  stages.push(stage("Initialize sum = 0", "A running total starts at 0 before the loop begins.", L.init, snapshot(arr, { counter: counter() })));

  for (let i = 0; i < arr.length; i++) {
    stages.push(
      stage(`Check i < ${arr.length}`, `i = ${i}: within bounds, so the loop body runs.`, L.cond, snapshot(arr, { active: [i], done: [...done], counter: counter() }))
    );
    sum += arr[i];
    done.push(i);
    stages.push(
      stage(
        `sum += arr[${i}]`,
        `sum becomes ${sum - arr[i]} + ${arr[i]} = ${sum}.`,
        L.body,
        snapshot(arr, { active: [i], done: [...done], counter: counter() })
      )
    );
  }

  stages.push(
    stage(`Check i < ${arr.length}`, `i = ${arr.length}: out of bounds, so the loop ends.`, L.cond, snapshot(arr, { done: [...done], counter: counter() }))
  );
  stages.push(stage("Print the sum", `${PRINT_VERB[lang]} the final total, ${sum}.`, L.print, snapshot(arr, { done: [...done], counter: counter() }), String(sum)));
  if (PROGRAM_END[lang]) {
    stages.push(stage("End of Program", PROGRAM_END[lang]!, L.end, snapshot(arr, { done: [...done], counter: counter() }), String(sum)));
  }

  return stages;
}

/* ----------------------------- Max and Min ----------------------------- */

const MAXMIN_LINES: Record<Language, { enterMain: number; declare: number; init: number; cond: number; maxCheck: number; minCheck: number; print: number; end: number }> = {
  c: { enterMain: 2, declare: 3, init: 4, cond: 5, maxCheck: 6, minCheck: 9, print: 13, end: 15 },
  cpp: { enterMain: 3, declare: 4, init: 5, cond: 6, maxCheck: 7, minCheck: 10, print: 14, end: 16 },
  java: { enterMain: 2, declare: 3, init: 4, cond: 5, maxCheck: 6, minCheck: 9, print: 13, end: 15 },
  python: { enterMain: 10, declare: 2, init: 3, cond: 4, maxCheck: 5, minCheck: 7, print: 9, end: 9 },
};

export const maxMinCode: Record<Language, string> = {
  c: `#include <stdio.h>
int main() {
    int arr[5] = {4, 2, 7, 1, 9};
    int maxVal = arr[0], minVal = arr[0];
    for (int i = 1; i < 5; i++) {
        if (arr[i] > maxVal) {
            maxVal = arr[i];
        }
        if (arr[i] < minVal) {
            minVal = arr[i];
        }
    }
    printf("max=%d min=%d\\n", maxVal, minVal);
    return 0;
}`,
  cpp: `#include <iostream>
using namespace std;
int main() {
    int arr[5] = {4, 2, 7, 1, 9};
    int maxVal = arr[0], minVal = arr[0];
    for (int i = 1; i < 5; i++) {
        if (arr[i] > maxVal) {
            maxVal = arr[i];
        }
        if (arr[i] < minVal) {
            minVal = arr[i];
        }
    }
    cout << "max=" << maxVal << " min=" << minVal << endl;
    return 0;
}`,
  java: `public class Main {
    public static void main(String[] args) {
        int[] arr = {4, 2, 7, 1, 9};
        int maxVal = arr[0], minVal = arr[0];
        for (int i = 1; i < arr.length; i++) {
            if (arr[i] > maxVal) {
                maxVal = arr[i];
            }
            if (arr[i] < minVal) {
                minVal = arr[i];
            }
        }
        System.out.println("max=" + maxVal + " min=" + minVal);
    }
}`,
  python: `def main():
    arr = [4, 2, 7, 1, 9]
    max_val = min_val = arr[0]
    for i in range(1, len(arr)):
        if arr[i] > max_val:
            max_val = arr[i]
        if arr[i] < min_val:
            min_val = arr[i]
    print(f"max={max_val} min={min_val}")
main()`,
};

export function buildMaxMinTrace(lang: Language): PipelineStage[] {
  const L = MAXMIN_LINES[lang];
  const arr = [4, 2, 7, 1, 9];
  const stages: PipelineStage[] = [...introStages(lang, L.enterMain)];
  let maxVal = arr[0];
  let minVal = arr[0];
  const done = [0];

  const pointers = () => [pointer("max", arr.indexOf(maxVal)), pointer("min", arr.indexOf(minVal))];

  stages.push(stage("Declare the array", `arr = [${arr.join(", ")}]`, L.declare, snapshot(arr)));
  stages.push(
    stage("Seed max and min with arr[0]", `Both maxVal and minVal start at arr[0] = ${arr[0]}, the only element seen so far.`, L.init, snapshot(arr, { active: [0], pointers: pointers() }))
  );

  for (let i = 1; i < arr.length; i++) {
    stages.push(
      stage(`Check i < ${arr.length}`, `i = ${i}: within bounds, so the loop body runs.`, L.cond, snapshot(arr, { active: [i], done: [...done], pointers: pointers() }))
    );
    if (arr[i] > maxVal) {
      maxVal = arr[i];
      stages.push(
        stage(`arr[${i}] = ${arr[i]} > maxVal`, `${arr[i]} is a new largest value, so maxVal updates to ${arr[i]}.`, L.maxCheck, snapshot(arr, { active: [i], done: [...done], pointers: pointers() }))
      );
    } else {
      stages.push(
        stage(`arr[${i}] = ${arr[i]} > maxVal? No`, `${arr[i]} is not bigger than maxVal = ${maxVal}, so maxVal is unchanged.`, L.maxCheck, snapshot(arr, { active: [i], done: [...done], pointers: pointers() }))
      );
    }
    if (arr[i] < minVal) {
      minVal = arr[i];
      stages.push(
        stage(`arr[${i}] = ${arr[i]} < minVal`, `${arr[i]} is a new smallest value, so minVal updates to ${arr[i]}.`, L.minCheck, snapshot(arr, { active: [i], done: [...done], pointers: pointers() }))
      );
    } else {
      stages.push(
        stage(`arr[${i}] = ${arr[i]} < minVal? No`, `${arr[i]} is not smaller than minVal = ${minVal}, so minVal is unchanged.`, L.minCheck, snapshot(arr, { active: [i], done: [...done], pointers: pointers() }))
      );
    }
    done.push(i);
  }

  stages.push(
    stage("Loop ends", `Every element has been compared. maxVal = ${maxVal}, minVal = ${minVal}.`, L.cond, snapshot(arr, { done: [...done], pointers: pointers() }))
  );
  stages.push(
    stage(
      "Print max and min",
      `${PRINT_VERB[lang]} the results: max=${maxVal} min=${minVal}.`,
      L.print,
      snapshot(arr, { done: [...done], pointers: pointers() }),
      `max=${maxVal} min=${minVal}`
    )
  );
  if (PROGRAM_END[lang]) {
    stages.push(stage("End of Program", PROGRAM_END[lang]!, L.end, snapshot(arr, { done: [...done], pointers: pointers() }), `max=${maxVal} min=${minVal}`));
  }

  return stages;
}

/* ----------------------------- Second Largest ----------------------------- */

const SECOND_LINES: Record<Language, { enterMain: number; declare: number; init: number; cond: number; firstCheck: number; secondCheck: number; print: number; end: number }> = {
  c: { enterMain: 2, declare: 3, init: 4, cond: 5, firstCheck: 6, secondCheck: 9, print: 13, end: 15 },
  cpp: { enterMain: 3, declare: 4, init: 5, cond: 6, firstCheck: 7, secondCheck: 10, print: 14, end: 16 },
  java: { enterMain: 2, declare: 3, init: 4, cond: 5, firstCheck: 6, secondCheck: 9, print: 13, end: 15 },
  python: { enterMain: 11, declare: 2, init: 3, cond: 4, firstCheck: 5, secondCheck: 8, print: 10, end: 10 },
};

export const secondLargestCode: Record<Language, string> = {
  c: `#include <stdio.h>
int main() {
    int arr[5] = {4, 2, 7, 1, 9};
    int largest = arr[0], second = -1;
    for (int i = 1; i < 5; i++) {
        if (arr[i] > largest) {
            second = largest;
            largest = arr[i];
        } else if (arr[i] > second && arr[i] != largest) {
            second = arr[i];
        }
    }
    printf("%d\\n", second);
    return 0;
}`,
  cpp: `#include <iostream>
using namespace std;
int main() {
    int arr[5] = {4, 2, 7, 1, 9};
    int largest = arr[0], second = -1;
    for (int i = 1; i < 5; i++) {
        if (arr[i] > largest) {
            second = largest;
            largest = arr[i];
        } else if (arr[i] > second && arr[i] != largest) {
            second = arr[i];
        }
    }
    cout << second << endl;
    return 0;
}`,
  java: `public class Main {
    public static void main(String[] args) {
        int[] arr = {4, 2, 7, 1, 9};
        int largest = arr[0], second = -1;
        for (int i = 1; i < arr.length; i++) {
            if (arr[i] > largest) {
                second = largest;
                largest = arr[i];
            } else if (arr[i] > second && arr[i] != largest) {
                second = arr[i];
            }
        }
        System.out.println(second);
    }
}`,
  python: `def main():
    arr = [4, 2, 7, 1, 9]
    largest, second = arr[0], -1
    for i in range(1, len(arr)):
        if arr[i] > largest:
            second = largest
            largest = arr[i]
        elif arr[i] > second and arr[i] != largest:
            second = arr[i]
    print(second)
main()`,
};

export function buildSecondLargestTrace(lang: Language): PipelineStage[] {
  const L = SECOND_LINES[lang];
  const arr = [4, 2, 7, 1, 9];
  const stages: PipelineStage[] = [...introStages(lang, L.enterMain)];
  let largest = arr[0];
  let second = -1;
  const done = [0];

  const pointers = () => {
    const pts = [pointer("largest", arr.lastIndexOf(largest))];
    if (second !== -1) pts.push(pointer("2nd", arr.lastIndexOf(second)));
    return pts;
  };

  stages.push(stage("Declare the array", `arr = [${arr.join(", ")}]`, L.declare, snapshot(arr)));
  stages.push(
    stage("Seed largest with arr[0]", `largest starts at arr[0] = ${arr[0]}; second starts at -1 (nothing found yet).`, L.init, snapshot(arr, { active: [0], pointers: pointers() }))
  );

  for (let i = 1; i < arr.length; i++) {
    stages.push(
      stage(`Check i < ${arr.length}`, `i = ${i}: within bounds, so the loop body runs.`, L.cond, snapshot(arr, { active: [i], done: [...done], pointers: pointers() }))
    );
    if (arr[i] > largest) {
      second = largest;
      largest = arr[i];
      stages.push(
        stage(
          `arr[${i}] = ${arr[i]} > largest`,
          `${arr[i]} beats the current largest (${second}), so the old largest slides down to second, and largest becomes ${arr[i]}.`,
          L.firstCheck,
          snapshot(arr, { active: [i], done: [...done], pointers: pointers() })
        )
      );
    } else if (arr[i] > second && arr[i] !== largest) {
      second = arr[i];
      stages.push(
        stage(
          `arr[${i}] = ${arr[i]} > second`,
          `${arr[i]} doesn't beat largest = ${largest}, but it beats the current second, so second becomes ${arr[i]}.`,
          L.secondCheck,
          snapshot(arr, { active: [i], done: [...done], pointers: pointers() })
        )
      );
    } else {
      stages.push(
        stage(
          `arr[${i}] = ${arr[i]} changes nothing`,
          `${arr[i]} is neither a new largest nor a new second largest, so both stay the same.`,
          L.secondCheck,
          snapshot(arr, { active: [i], done: [...done], pointers: pointers() })
        )
      );
    }
    done.push(i);
  }

  stages.push(
    stage("Loop ends", `Every element has been compared. largest = ${largest}, second largest = ${second}.`, L.cond, snapshot(arr, { done: [...done], pointers: pointers() }))
  );
  stages.push(
    stage("Print the second largest", `${PRINT_VERB[lang]} second, which is ${second}.`, L.print, snapshot(arr, { done: [...done], pointers: pointers() }), String(second))
  );
  if (PROGRAM_END[lang]) {
    stages.push(stage("End of Program", PROGRAM_END[lang]!, L.end, snapshot(arr, { done: [...done], pointers: pointers() }), String(second)));
  }

  return stages;
}

/* ----------------------------- Reverse an Array ----------------------------- */

const REVERSE_LINES: Record<Language, { enterMain: number; declare: number; init: number; cond: number; swap: number; move: number; print: number; end: number }> = {
  c: { enterMain: 2, declare: 3, init: 4, cond: 5, swap: 6, move: 9, print: 12, end: 14 },
  cpp: { enterMain: 3, declare: 4, init: 5, cond: 6, swap: 7, move: 10, print: 13, end: 15 },
  java: { enterMain: 2, declare: 3, init: 4, cond: 5, swap: 6, move: 9, print: 12, end: 14 },
  python: { enterMain: 9, declare: 2, init: 3, cond: 4, swap: 5, move: 6, print: 8, end: 8 },
};

export const reverseCode: Record<Language, string> = {
  c: `#include <stdio.h>
int main() {
    int arr[5] = {4, 2, 7, 1, 9};
    int left = 0, right = 4;
    while (left < right) {
        int temp = arr[left];
        arr[left] = arr[right];
        arr[right] = temp;
        left++;
        right--;
    }
    for (int i = 0; i < 5; i++) printf("%d ", arr[i]);
    return 0;
}`,
  cpp: `#include <iostream>
using namespace std;
int main() {
    int arr[5] = {4, 2, 7, 1, 9};
    int left = 0, right = 4;
    while (left < right) {
        int temp = arr[left];
        arr[left] = arr[right];
        arr[right] = temp;
        left++;
        right--;
    }
    for (int i = 0; i < 5; i++) cout << arr[i] << " ";
    return 0;
}`,
  java: `public class Main {
    public static void main(String[] args) {
        int[] arr = {4, 2, 7, 1, 9};
        int left = 0, right = arr.length - 1;
        while (left < right) {
            int temp = arr[left];
            arr[left] = arr[right];
            arr[right] = temp;
            left++;
            right--;
        }
        for (int v : arr) System.out.print(v + " ");
    }
}`,
  python: `def main():
    arr = [4, 2, 7, 1, 9]
    left, right = 0, len(arr) - 1
    while left < right:
        arr[left], arr[right] = arr[right], arr[left]
        left += 1
        right -= 1
    print(*arr)
main()`,
};

export function buildReverseTrace(lang: Language): PipelineStage[] {
  const L = REVERSE_LINES[lang];
  const arr = [4, 2, 7, 1, 9];
  const stages: PipelineStage[] = [...introStages(lang, L.enterMain)];
  let left = 0;
  let right = arr.length - 1;

  stages.push(stage("Declare the array", `arr = [${arr.join(", ")}]`, L.declare, snapshot(arr)));
  stages.push(
    stage("Place two pointers", `left starts at index 0, right starts at the last index (${right}).`, L.init, snapshot(arr, { pointers: [pointer("left", left), pointer("right", right)] }))
  );

  while (left < right) {
    stages.push(
      stage(`Check left < right`, `left = ${left}, right = ${right}: left is still before right, so the loop body runs.`, L.cond, snapshot(arr, { pointers: [pointer("left", left), pointer("right", right)] }))
    );
    const before = `[${arr.join(", ")}]`;
    const tmp = arr[left];
    arr[left] = arr[right];
    arr[right] = tmp;
    stages.push(
      stage(
        `Swap arr[${left}] and arr[${right}]`,
        `${before} becomes [${arr.join(", ")}], the elements at left and right trade places.`,
        L.swap,
        snapshot(arr, { active: [left, right] })
      )
    );
    left++;
    right--;
    stages.push(
      stage("Move pointers inward", `left advances to ${left}, right retreats to ${right}.`, L.move, snapshot(arr, { pointers: left <= right ? [pointer("left", left), pointer("right", right)] : [] }))
    );
  }

  stages.push(
    stage("Check left < right", `left = ${left}, right = ${right}: the pointers have met or crossed, so the loop ends.`, L.cond, snapshot(arr, { done: arr.map((_, i) => i) }))
  );
  stages.push(stage("Print the reversed array", `${PRINT_VERB[lang]} the final array: [${arr.join(", ")}].`, L.print, snapshot(arr, { done: arr.map((_, i) => i) }), arr.join(" ")));
  if (PROGRAM_END[lang]) {
    stages.push(stage("End of Program", PROGRAM_END[lang]!, L.end, snapshot(arr, { done: arr.map((_, i) => i) }), arr.join(" ")));
  }

  return stages;
}

/* ----------------------------- All Operations: Insertion ----------------------------- */

const INSERT_LINES: Record<Language, { enterMain: number; declare: number; cond: number; shift: number; place: number; print: number; end: number }> = {
  c: { enterMain: 2, declare: 3, cond: 5, shift: 6, place: 8, print: 10, end: 12 },
  cpp: { enterMain: 3, declare: 4, cond: 6, shift: 7, place: 9, print: 11, end: 13 },
  java: { enterMain: 2, declare: 3, cond: 5, shift: 6, place: 8, print: 10, end: 12 },
  python: { enterMain: 5, declare: 2, cond: 3, shift: 3, place: 3, print: 4, end: 4 },
};

function insertCodeFor(lang: Language, index: number, value: number): string {
  if (lang === "c") {
    return `#include <stdio.h>
int main() {
    int arr[6] = {4, 2, 7, 1, 9, 0};
    int size = 5, index = ${index}, value = ${value};
    for (int i = size; i > index; i--) {
        arr[i] = arr[i - 1];
    }
    arr[index] = value;
    size++;
    for (int i = 0; i < size; i++) printf("%d ", arr[i]);
    return 0;
}`;
  }
  if (lang === "cpp") {
    return `#include <iostream>
using namespace std;
int main() {
    int arr[6] = {4, 2, 7, 1, 9, 0};
    int size = 5, index = ${index}, value = ${value};
    for (int i = size; i > index; i--) {
        arr[i] = arr[i - 1];
    }
    arr[index] = value;
    size++;
    for (int i = 0; i < size; i++) cout << arr[i] << " ";
    return 0;
}`;
  }
  if (lang === "java") {
    return `public class Main {
    public static void main(String[] args) {
        int[] arr = {4, 2, 7, 1, 9, 0};
        int size = 5, index = ${index}, value = ${value};
        for (int i = size; i > index; i--) {
            arr[i] = arr[i - 1];
        }
        arr[index] = value;
        size++;
        for (int i = 0; i < size; i++) System.out.print(arr[i] + " ");
    }
}`;
  }
  return `def main():
    arr = [4, 2, 7, 1, 9]
    arr.insert(${index}, ${value})
    print(*arr)
main()`;
}

export function insertCodeAll(index: number, value: number): Record<Language, string> {
  return { c: insertCodeFor("c", index, value), cpp: insertCodeFor("cpp", index, value), java: insertCodeFor("java", index, value), python: insertCodeFor("python", index, value) };
}

export const insertCode = insertCodeAll(2, 6);

export function buildInsertionTrace(lang: Language, rawIndex = 2, rawValue = 6): PipelineStage[] {
  const L = INSERT_LINES[lang];
  const arr = [4, 2, 7, 1, 9, 0];
  let size = 5;
  const index = Math.max(0, Math.min(size, Math.round(rawIndex)));
  const value = Math.round(rawValue);
  const stages: PipelineStage[] = [...introStages(lang, L.enterMain)];

  stages.push(
    stage("Declare array, size, index, value", `arr holds ${size} used slots (one spare at the end); we'll insert ${value} at index ${index}.`, L.declare, snapshot(arr.slice(0, size)))
  );

  for (let i = size; i > index; i--) {
    stages.push(
      stage(`Check i > ${index}`, `i = ${i}: still past the insertion point, so a slot must be shifted right first.`, L.cond, snapshot(arr.slice(0, size + 1), { active: [i, i - 1] }))
    );
    arr[i] = arr[i - 1];
    stages.push(
      stage(`arr[${i}] = arr[${i - 1}]`, `The value at index ${i - 1} (${arr[i]}) moves right into index ${i}, freeing up index ${index} for the new value.`, L.shift, snapshot(arr.slice(0, size + 1), { active: [i] }))
    );
  }

  arr[index] = value;
  size++;
  stages.push(
    stage(`arr[${index}] = ${value}`, `With room made, ${value} is written into index ${index}. size grows to ${size}.`, L.place, snapshot(arr.slice(0, size), { active: [index] }))
  );

  stages.push(
    stage("Print the array", `${PRINT_VERB[lang]} every used slot: [${arr.slice(0, size).join(", ")}].`, L.print, snapshot(arr.slice(0, size), { done: arr.slice(0, size).map((_, i) => i) }), arr.slice(0, size).join(" "))
  );
  if (PROGRAM_END[lang]) {
    stages.push(stage("End of Program", PROGRAM_END[lang]!, L.end, snapshot(arr.slice(0, size), { done: arr.slice(0, size).map((_, i) => i) }), arr.slice(0, size).join(" ")));
  }

  return stages;
}

/* ----------------------------- All Operations: Deletion ----------------------------- */

const DELETE_LINES: Record<Language, { enterMain: number; declare: number; cond: number; shift: number; shrink: number; print: number; end: number }> = {
  c: { enterMain: 2, declare: 3, cond: 5, shift: 6, shrink: 8, print: 9, end: 11 },
  cpp: { enterMain: 3, declare: 4, cond: 6, shift: 7, shrink: 9, print: 10, end: 12 },
  java: { enterMain: 2, declare: 3, cond: 5, shift: 6, shrink: 8, print: 9, end: 11 },
  python: { enterMain: 5, declare: 2, cond: 3, shift: 3, shrink: 3, print: 4, end: 4 },
};

function deleteCodeFor(lang: Language, index: number): string {
  if (lang === "c") {
    return `#include <stdio.h>
int main() {
    int arr[5] = {4, 2, 7, 1, 9};
    int size = 5, index = ${index};
    for (int i = index; i < size - 1; i++) {
        arr[i] = arr[i + 1];
    }
    size--;
    for (int i = 0; i < size; i++) printf("%d ", arr[i]);
    return 0;
}`;
  }
  if (lang === "cpp") {
    return `#include <iostream>
using namespace std;
int main() {
    int arr[5] = {4, 2, 7, 1, 9};
    int size = 5, index = ${index};
    for (int i = index; i < size - 1; i++) {
        arr[i] = arr[i + 1];
    }
    size--;
    for (int i = 0; i < size; i++) cout << arr[i] << " ";
    return 0;
}`;
  }
  if (lang === "java") {
    return `public class Main {
    public static void main(String[] args) {
        int[] arr = {4, 2, 7, 1, 9};
        int size = 5, index = ${index};
        for (int i = index; i < size - 1; i++) {
            arr[i] = arr[i + 1];
        }
        size--;
        for (int i = 0; i < size; i++) System.out.print(arr[i] + " ");
    }
}`;
  }
  return `def main():
    arr = [4, 2, 7, 1, 9]
    arr.pop(${index})
    print(*arr)
main()`;
}

export function deleteCodeAll(index: number): Record<Language, string> {
  return { c: deleteCodeFor("c", index), cpp: deleteCodeFor("cpp", index), java: deleteCodeFor("java", index), python: deleteCodeFor("python", index) };
}

export const deleteCode = deleteCodeAll(1);

export function buildDeletionTrace(lang: Language, rawIndex = 1): PipelineStage[] {
  const L = DELETE_LINES[lang];
  const arr = [4, 2, 7, 1, 9];
  let size = 5;
  const index = Math.max(0, Math.min(size - 1, Math.round(rawIndex)));
  const stages: PipelineStage[] = [...introStages(lang, L.enterMain)];

  stages.push(
    stage("Declare array, size, index", `arr = [${arr.join(", ")}]; we'll delete the element at index ${index} (value ${arr[index]}).`, L.declare, snapshot(arr, { active: [index] }))
  );

  for (let i = index; i < size - 1; i++) {
    stages.push(
      stage(`Check i < ${size - 1}`, `i = ${i}: still before the last used slot, so the next value shifts left.`, L.cond, snapshot(arr.slice(0, size), { active: [i, i + 1] }))
    );
    arr[i] = arr[i + 1];
    stages.push(
      stage(`arr[${i}] = arr[${i + 1}]`, `The value at index ${i + 1} (${arr[i]}) moves left into index ${i}, overwriting the deleted value.`, L.shift, snapshot(arr.slice(0, size), { active: [i] }))
    );
  }

  size--;
  stages.push(stage("size--", `The logical size shrinks to ${size}; the trailing slot is now unused.`, L.shrink, snapshot(arr.slice(0, size))));

  stages.push(
    stage("Print the array", `${PRINT_VERB[lang]} every remaining slot: [${arr.slice(0, size).join(", ")}].`, L.print, snapshot(arr.slice(0, size), { done: arr.slice(0, size).map((_, i) => i) }), arr.slice(0, size).join(" "))
  );
  if (PROGRAM_END[lang]) {
    stages.push(stage("End of Program", PROGRAM_END[lang]!, L.end, snapshot(arr.slice(0, size), { done: arr.slice(0, size).map((_, i) => i) }), arr.slice(0, size).join(" ")));
  }

  return stages;
}

/* ----------------------------- All Operations: Linear Search ----------------------------- */

const SEARCH_LINES: Record<Language, { enterMain: number; declare: number; cond: number; check: number; found: number; notFound: number; end: number }> = {
  c: { enterMain: 2, declare: 3, cond: 5, check: 6, found: 7, notFound: 11, end: 13 },
  cpp: { enterMain: 3, declare: 4, cond: 6, check: 7, found: 8, notFound: 12, end: 14 },
  java: { enterMain: 2, declare: 3, cond: 5, check: 6, found: 7, notFound: 11, end: 13 },
  python: { enterMain: 10, declare: 2, cond: 4, check: 5, found: 6, notFound: 9, end: 10 },
};

export const searchCode: Record<Language, string> = {
  c: `#include <stdio.h>
int main() {
    int arr[5] = {4, 2, 7, 1, 9};
    int target = 1;
    for (int i = 0; i < 5; i++) {
        if (arr[i] == target) {
            printf("found at %d\\n", i);
            return 0;
        }
    }
    printf("not found\\n");
    return 0;
}`,
  cpp: `#include <iostream>
using namespace std;
int main() {
    int arr[5] = {4, 2, 7, 1, 9};
    int target = 1;
    for (int i = 0; i < 5; i++) {
        if (arr[i] == target) {
            cout << "found at " << i << endl;
            return 0;
        }
    }
    cout << "not found" << endl;
    return 0;
}`,
  java: `public class Main {
    public static void main(String[] args) {
        int[] arr = {4, 2, 7, 1, 9};
        int target = 1;
        for (int i = 0; i < arr.length; i++) {
            if (arr[i] == target) {
                System.out.println("found at " + i);
                return;
            }
        }
        System.out.println("not found");
    }
}`,
  python: `def main():
    arr = [4, 2, 7, 1, 9]
    target = 1
    for i in range(len(arr)):
        if arr[i] == target:
            print(f"found at {i}")
            break
    else:
        print("not found")
main()`,
};

export function buildSearchTrace(lang: Language): PipelineStage[] {
  const L = SEARCH_LINES[lang];
  const arr = [4, 2, 7, 1, 9];
  const target = 1;
  const stages: PipelineStage[] = [...introStages(lang, L.enterMain)];

  stages.push(stage("Declare array and target", `arr = [${arr.join(", ")}]; searching for ${target}.`, L.declare, snapshot(arr)));

  for (let i = 0; i < arr.length; i++) {
    stages.push(
      stage(`Check i < ${arr.length}`, `i = ${i}: within bounds, so the loop body runs.`, L.cond, snapshot(arr, { active: [i], done: Array.from({ length: i }, (_, k) => k) }))
    );
    if (arr[i] === target) {
      stages.push(
        stage(`arr[${i}] == ${target}`, `Match found! arr[${i}] equals the target, so the search stops here.`, L.check, snapshot(arr, { active: [i], done: Array.from({ length: i }, (_, k) => k) }))
      );
      stages.push(
        stage("Print the index and return", `${PRINT_VERB[lang]} "found at ${i}", then exits immediately.`, L.found, snapshot(arr, { active: [i] }), `found at ${i}`)
      );
      if (PROGRAM_END[lang]) {
        stages.push(stage("End of Program", PROGRAM_END[lang]!, L.end, snapshot(arr, { active: [i] }), `found at ${i}`));
      }
      return stages;
    }
    stages.push(
      stage(`arr[${i}] == ${target}? No`, `${arr[i]} doesn't match ${target}, so the loop continues.`, L.check, snapshot(arr, { active: [i], done: Array.from({ length: i + 1 }, (_, k) => k) }))
    );
  }

  stages.push(stage("Loop ends without a match", `Every element was checked and none equaled ${target}.`, L.cond, snapshot(arr, { done: arr.map((_, i) => i) })));
  stages.push(stage("Print not found", `${PRINT_VERB[lang]} "not found".`, L.notFound, snapshot(arr, { done: arr.map((_, i) => i) }), "not found"));
  if (PROGRAM_END[lang]) {
    stages.push(stage("End of Program", PROGRAM_END[lang]!, L.end, snapshot(arr, { done: arr.map((_, i) => i) }), "not found"));
  }

  return stages;
}

/* ----------------------------- All Operations: Update ----------------------------- */

const UPDATE_LINES: Record<Language, { enterMain: number; declare: number; assign: number; print: number; end: number }> = {
  c: { enterMain: 2, declare: 3, assign: 4, print: 5, end: 7 },
  cpp: { enterMain: 3, declare: 4, assign: 5, print: 6, end: 8 },
  java: { enterMain: 2, declare: 3, assign: 4, print: 5, end: 7 },
  python: { enterMain: 5, declare: 2, assign: 3, print: 4, end: 4 },
};

function updateCodeFor(lang: Language, index: number, value: number): string {
  if (lang === "c") {
    return `#include <stdio.h>
int main() {
    int arr[5] = {4, 2, 7, 1, 9};
    arr[${index}] = ${value};
    for (int i = 0; i < 5; i++) printf("%d ", arr[i]);
    return 0;
}`;
  }
  if (lang === "cpp") {
    return `#include <iostream>
using namespace std;
int main() {
    int arr[5] = {4, 2, 7, 1, 9};
    arr[${index}] = ${value};
    for (int i = 0; i < 5; i++) cout << arr[i] << " ";
    return 0;
}`;
  }
  if (lang === "java") {
    return `public class Main {
    public static void main(String[] args) {
        int[] arr = {4, 2, 7, 1, 9};
        arr[${index}] = ${value};
        for (int v : arr) System.out.print(v + " ");
    }
}`;
  }
  return `def main():
    arr = [4, 2, 7, 1, 9]
    arr[${index}] = ${value}
    print(*arr)
main()`;
}

export function updateCodeAll(index: number, value: number): Record<Language, string> {
  return { c: updateCodeFor("c", index, value), cpp: updateCodeFor("cpp", index, value), java: updateCodeFor("java", index, value), python: updateCodeFor("python", index, value) };
}

export const updateCode = updateCodeAll(3, 8);

export function buildUpdateTrace(lang: Language, rawIndex = 3, rawValue = 8): PipelineStage[] {
  const L = UPDATE_LINES[lang];
  const arr = [4, 2, 7, 1, 9];
  const index = Math.max(0, Math.min(arr.length - 1, Math.round(rawIndex)));
  const value = Math.round(rawValue);
  const stages: PipelineStage[] = [...introStages(lang, L.enterMain)];

  stages.push(stage("Declare the array", `arr = [${arr.join(", ")}]`, L.declare, snapshot(arr)));
  stages.push(stage(`Check index ${index} is in bounds`, `Index ${index} is valid (0 to ${arr.length - 1}), so the write is safe.`, L.assign, snapshot(arr, { active: [index] })));
  const before = arr[index];
  arr[index] = value;
  stages.push(stage(`arr[${index}] = ${value}`, `The value at index ${index} changes from ${before} to ${value}, no shifting needed, since update doesn't change the array's size.`, L.assign, snapshot(arr, { active: [index] })));
  stages.push(stage("Print the array", `${PRINT_VERB[lang]} the updated array: [${arr.join(", ")}].`, L.print, snapshot(arr, { done: arr.map((_, i) => i) }), arr.join(" ")));
  if (PROGRAM_END[lang]) {
    stages.push(stage("End of Program", PROGRAM_END[lang]!, L.end, snapshot(arr, { done: arr.map((_, i) => i) }), arr.join(" ")));
  }

  return stages;
}
