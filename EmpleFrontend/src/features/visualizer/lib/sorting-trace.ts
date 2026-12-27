import type { Language } from "@/features/visualizer/lib/topics";
import type { PipelineStage } from "@/features/visualizer/lib/content-types";
import { PRINT_VERB, PROGRAM_END, snapshot, pointer, stage, introStages } from "@/features/visualizer/lib/trace-helpers";

const DEMO = [5, 2, 8, 1, 9];

/* ================================================================
   BUBBLE SORT
   ================================================================ */

const BUBBLE_LINES: Record<Language, { enterMain: number; outer: number; inner: number; cond: number; swap1: number; swap2: number; swap3: number; print: number; end: number }> = {
  c: { enterMain: 2, outer: 5, inner: 6, cond: 7, swap1: 8, swap2: 9, swap3: 10, print: 15, end: 18 },
  cpp: { enterMain: 3, outer: 6, inner: 7, cond: 8, swap1: 9, swap2: 10, swap3: 11, print: 16, end: 19 },
  java: { enterMain: 2, outer: 5, inner: 6, cond: 7, swap1: 8, swap2: 9, swap3: 10, print: 15, end: 18 },
  python: { enterMain: 9, outer: 4, inner: 5, cond: 6, swap1: 7, swap2: 7, swap3: 7, print: 8, end: 8 },
};

export const bubbleSortCode: Record<Language, string> = {
  c: `#include <stdio.h>
int main() {
    int arr[5] = {5, 2, 8, 1, 9};
    int n = 5;
    for (int i = 0; i < n - 1; i++) {
        for (int j = 0; j < n - i - 1; j++) {
            if (arr[j] > arr[j + 1]) {
                int temp = arr[j];
                arr[j] = arr[j + 1];
                arr[j + 1] = temp;
            }
        }
    }
    for (int i = 0; i < n; i++) {
        printf("%d ", arr[i]);
    }
    return 0;
}`,
  cpp: `#include <iostream>
using namespace std;
int main() {
    int arr[5] = {5, 2, 8, 1, 9};
    int n = 5;
    for (int i = 0; i < n - 1; i++) {
        for (int j = 0; j < n - i - 1; j++) {
            if (arr[j] > arr[j + 1]) {
                int temp = arr[j];
                arr[j] = arr[j + 1];
                arr[j + 1] = temp;
            }
        }
    }
    for (int i = 0; i < n; i++) {
        cout << arr[i] << " ";
    }
    return 0;
}`,
  java: `public class Main {
    public static void main(String[] args) {
        int[] arr = {5, 2, 8, 1, 9};
        int n = 5;
        for (int i = 0; i < n - 1; i++) {
            for (int j = 0; j < n - i - 1; j++) {
                if (arr[j] > arr[j + 1]) {
                    int temp = arr[j];
                    arr[j] = arr[j + 1];
                    arr[j + 1] = temp;
                }
            }
        }
        for (int i = 0; i < n; i++) {
            System.out.print(arr[i] + " ");
        }
    }
}`,
  python: `def main():
    arr = [5, 2, 8, 1, 9]
    n = len(arr)
    for i in range(n - 1):
        for j in range(n - i - 1):
            if arr[j] > arr[j + 1]:
                arr[j], arr[j + 1] = arr[j + 1], arr[j]
    print(*arr)
main()`,
};

export function buildBubbleSortTrace(lang: Language): PipelineStage[] {
  const L = BUBBLE_LINES[lang];
  const arr = [...DEMO];
  const n = arr.length;
  const stages: PipelineStage[] = [...introStages(lang, L.enterMain)];
  const done: number[] = [];

  stages.push(stage("Declare the array", `arr = [${arr.join(", ")}], ${n} elements to sort.`, L.outer, snapshot(arr)));

  for (let i = 0; i < n - 1; i++) {
    stages.push(stage(`Start pass i = ${i}`, `Pass ${i + 1}: the largest ${i === 0 ? "" : "remaining "}element will bubble to index ${n - 1 - i}.`, L.outer, snapshot(arr, { done: [...done], pointers: [pointer("i", i)] })));
    for (let j = 0; j < n - i - 1; j++) {
      const swap = arr[j] > arr[j + 1];
      stages.push(
        stage(
          `Compare arr[${j}] and arr[${j + 1}]`,
          `${arr[j]} ${swap ? ">" : "<="} ${arr[j + 1]}: ${swap ? "out of order, swap them." : "already in order, no swap."}`,
          L.cond,
          snapshot(arr, { active: [j, j + 1], done: [...done], pointers: [pointer("i", i), pointer("j", j)] })
        )
      );
      if (swap) {
        const tmp = arr[j];
        arr[j] = arr[j + 1];
        arr[j + 1] = tmp;
        stages.push(
          stage(
            `Swap arr[${j}] and arr[${j + 1}]`,
            `arr[${j}] and arr[${j + 1}] trade places: [${arr.join(", ")}].`,
            L.swap2,
            snapshot(arr, { active: [j, j + 1], done: [...done], pointers: [pointer("i", i), pointer("j", j)] })
          )
        );
      }
    }
    done.unshift(n - 1 - i);
    stages.push(stage(`End of pass ${i + 1}`, `arr[${n - 1 - i}] = ${arr[n - 1 - i]} is now in its final sorted position.`, L.outer, snapshot(arr, { done: [...done] })));
  }

  stages.push(stage("Print the sorted array", `${PRINT_VERB[lang]} every element: [${arr.join(", ")}].`, L.print, snapshot(arr, { done: arr.map((_, i) => i) }), arr.join(" ")));
  if (PROGRAM_END[lang]) {
    stages.push(stage("End of Program", PROGRAM_END[lang]!, L.end, snapshot(arr, { done: arr.map((_, i) => i) }), arr.join(" ")));
  }

  return stages;
}

/* ================================================================
   SELECTION SORT
   ================================================================ */

const SELECTION_LINES: Record<Language, { enterMain: number; outer: number; initMin: number; inner: number; cond: number; update: number; swap: number; print: number; end: number }> = {
  c: { enterMain: 2, outer: 5, initMin: 6, inner: 7, cond: 8, update: 9, swap: 12, print: 17, end: 20 },
  cpp: { enterMain: 3, outer: 6, initMin: 7, inner: 8, cond: 9, update: 10, swap: 13, print: 18, end: 21 },
  java: { enterMain: 2, outer: 5, initMin: 6, inner: 7, cond: 8, update: 9, swap: 12, print: 17, end: 20 },
  python: { enterMain: 11, outer: 4, initMin: 5, inner: 6, cond: 7, update: 8, swap: 9, print: 10, end: 10 },
};

export const selectionSortCode: Record<Language, string> = {
  c: `#include <stdio.h>
int main() {
    int arr[5] = {5, 2, 8, 1, 9};
    int n = 5;
    for (int i = 0; i < n - 1; i++) {
        int minIdx = i;
        for (int j = i + 1; j < n; j++) {
            if (arr[j] < arr[minIdx]) {
                minIdx = j;
            }
        }
        int temp = arr[i];
        arr[i] = arr[minIdx];
        arr[minIdx] = temp;
    }
    for (int i = 0; i < n; i++) {
        printf("%d ", arr[i]);
    }
    return 0;
}`,
  cpp: `#include <iostream>
using namespace std;
int main() {
    int arr[5] = {5, 2, 8, 1, 9};
    int n = 5;
    for (int i = 0; i < n - 1; i++) {
        int minIdx = i;
        for (int j = i + 1; j < n; j++) {
            if (arr[j] < arr[minIdx]) {
                minIdx = j;
            }
        }
        int temp = arr[i];
        arr[i] = arr[minIdx];
        arr[minIdx] = temp;
    }
    for (int i = 0; i < n; i++) {
        cout << arr[i] << " ";
    }
    return 0;
}`,
  java: `public class Main {
    public static void main(String[] args) {
        int[] arr = {5, 2, 8, 1, 9};
        int n = 5;
        for (int i = 0; i < n - 1; i++) {
            int minIdx = i;
            for (int j = i + 1; j < n; j++) {
                if (arr[j] < arr[minIdx]) {
                    minIdx = j;
                }
            }
            int temp = arr[i];
            arr[i] = arr[minIdx];
            arr[minIdx] = temp;
        }
        for (int i = 0; i < n; i++) {
            System.out.print(arr[i] + " ");
        }
    }
}`,
  python: `def main():
    arr = [5, 2, 8, 1, 9]
    n = len(arr)
    for i in range(n - 1):
        min_idx = i
        for j in range(i + 1, n):
            if arr[j] < arr[min_idx]:
                min_idx = j
        arr[i], arr[min_idx] = arr[min_idx], arr[i]
    print(*arr)
main()`,
};

export function buildSelectionSortTrace(lang: Language): PipelineStage[] {
  const L = SELECTION_LINES[lang];
  const arr = [...DEMO];
  const n = arr.length;
  const stages: PipelineStage[] = [...introStages(lang, L.enterMain)];
  const done: number[] = [];

  stages.push(stage("Declare the array", `arr = [${arr.join(", ")}], ${n} elements to sort.`, L.outer, snapshot(arr)));

  for (let i = 0; i < n - 1; i++) {
    let minIdx = i;
    stages.push(stage(`Start pass i = ${i}`, `Assume arr[${i}] = ${arr[i]} is the smallest remaining value for now.`, L.initMin, snapshot(arr, { done: [...done], pointers: [pointer("i", i), pointer("min", minIdx)] })));

    for (let j = i + 1; j < n; j++) {
      const better = arr[j] < arr[minIdx];
      stages.push(
        stage(
          `Compare arr[${j}] and current min`,
          `${arr[j]} ${better ? "<" : ">="} ${arr[minIdx]} (current min, arr[${minIdx}]): ${better ? "new minimum found!" : "not smaller, min stays the same."}`,
          L.cond,
          snapshot(arr, { active: [j, minIdx], done: [...done], pointers: [pointer("i", i), pointer("j", j), pointer("min", minIdx)] })
        )
      );
      if (better) {
        minIdx = j;
        stages.push(
          stage(
            `minIdx = ${j}`,
            `minIdx now points at arr[${j}] = ${arr[j]}, the smallest value seen so far in this pass.`,
            L.update,
            snapshot(arr, { active: [j], done: [...done], pointers: [pointer("i", i), pointer("min", minIdx)] })
          )
        );
      }
    }

    if (minIdx !== i) {
      const tmp = arr[i];
      arr[i] = arr[minIdx];
      arr[minIdx] = tmp;
    }
    done.push(i);
    stages.push(
      stage(
        `Swap arr[${i}] and arr[${minIdx}]`,
        `The smallest remaining value is placed at index ${i}: [${arr.join(", ")}]. arr[${i}] is now in its final sorted position.`,
        L.swap,
        snapshot(arr, { done: [...done] })
      )
    );
  }

  done.push(n - 1);
  stages.push(stage("Print the sorted array", `${PRINT_VERB[lang]} every element: [${arr.join(", ")}].`, L.print, snapshot(arr, { done: arr.map((_, i) => i) }), arr.join(" ")));
  if (PROGRAM_END[lang]) {
    stages.push(stage("End of Program", PROGRAM_END[lang]!, L.end, snapshot(arr, { done: arr.map((_, i) => i) }), arr.join(" ")));
  }

  return stages;
}

/* ================================================================
   INSERTION SORT
   ================================================================ */

const INSERTION_LINES: Record<Language, { enterMain: number; outer: number; key: number; initJ: number; cond: number; shift: number; decJ: number; place: number; print: number; end: number }> = {
  c: { enterMain: 2, outer: 5, key: 6, initJ: 7, cond: 8, shift: 9, decJ: 10, place: 12, print: 15, end: 18 },
  cpp: { enterMain: 3, outer: 6, key: 7, initJ: 8, cond: 9, shift: 10, decJ: 11, place: 13, print: 16, end: 19 },
  java: { enterMain: 2, outer: 5, key: 6, initJ: 7, cond: 8, shift: 9, decJ: 10, place: 12, print: 15, end: 18 },
  python: { enterMain: 12, outer: 4, key: 5, initJ: 6, cond: 7, shift: 8, decJ: 9, place: 10, print: 11, end: 11 },
};

export const insertionSortCode: Record<Language, string> = {
  c: `#include <stdio.h>
int main() {
    int arr[5] = {5, 2, 8, 1, 9};
    int n = 5;
    for (int i = 1; i < n; i++) {
        int key = arr[i];
        int j = i - 1;
        while (j >= 0 && arr[j] > key) {
            arr[j + 1] = arr[j];
            j--;
        }
        arr[j + 1] = key;
    }
    for (int i = 0; i < n; i++) {
        printf("%d ", arr[i]);
    }
    return 0;
}`,
  cpp: `#include <iostream>
using namespace std;
int main() {
    int arr[5] = {5, 2, 8, 1, 9};
    int n = 5;
    for (int i = 1; i < n; i++) {
        int key = arr[i];
        int j = i - 1;
        while (j >= 0 && arr[j] > key) {
            arr[j + 1] = arr[j];
            j--;
        }
        arr[j + 1] = key;
    }
    for (int i = 0; i < n; i++) {
        cout << arr[i] << " ";
    }
    return 0;
}`,
  java: `public class Main {
    public static void main(String[] args) {
        int[] arr = {5, 2, 8, 1, 9};
        int n = 5;
        for (int i = 1; i < n; i++) {
            int key = arr[i];
            int j = i - 1;
            while (j >= 0 && arr[j] > key) {
                arr[j + 1] = arr[j];
                j--;
            }
            arr[j + 1] = key;
        }
        for (int i = 0; i < n; i++) {
            System.out.print(arr[i] + " ");
        }
    }
}`,
  python: `def main():
    arr = [5, 2, 8, 1, 9]
    n = len(arr)
    for i in range(1, n):
        key = arr[i]
        j = i - 1
        while j >= 0 and arr[j] > key:
            arr[j + 1] = arr[j]
            j -= 1
        arr[j + 1] = key
    print(*arr)
main()`,
};

export function buildInsertionSortTrace(lang: Language): PipelineStage[] {
  const L = INSERTION_LINES[lang];
  const arr = [...DEMO];
  const n = arr.length;
  const stages: PipelineStage[] = [...introStages(lang, L.enterMain)];

  stages.push(stage("Declare the array", `arr = [${arr.join(", ")}], ${n} elements to sort.`, L.outer, snapshot(arr, { done: [0] })));

  for (let i = 1; i < n; i++) {
    const key = arr[i];
    let j = i - 1;
    stages.push(stage(`key = arr[${i}]`, `key = ${key}, the value we're about to insert into the sorted prefix [${arr.slice(0, i).join(", ")}].`, L.key, snapshot(arr, { active: [i], done: Array.from({ length: i }, (_, k) => k), pointers: [pointer("i", i), pointer("key", i)] })));

    while (j >= 0 && arr[j] > key) {
      stages.push(
        stage(
          `Check arr[${j}] > key`,
          `${arr[j]} > ${key}: still out of order, shift arr[${j}] one slot to the right.`,
          L.cond,
          snapshot(arr, { active: [j], pointers: [pointer("j", j), pointer("key", j + 1)] })
        )
      );
      arr[j + 1] = arr[j];
      stages.push(
        stage(
          `arr[${j + 1}] = arr[${j}]`,
          `${arr[j]} moves right to make room: [${arr.join(", ")}].`,
          L.shift,
          snapshot(arr, { active: [j, j + 1] })
        )
      );
      j--;
    }
    stages.push(
      stage(
        `Check loop condition`,
        j < 0 ? "j < 0: reached the front of the array, stop shifting." : `${arr[j]} <= ${key}: found key's correct position, stop shifting.`,
        L.cond,
        snapshot(arr, { active: j >= 0 ? [j] : [] })
      )
    );

    arr[j + 1] = key;
    stages.push(
      stage(
        `arr[${j + 1}] = key`,
        `key (${key}) is inserted at index ${j + 1}: [${arr.join(", ")}]. The prefix up to index ${i} is now sorted.`,
        L.place,
        snapshot(arr, { done: Array.from({ length: i + 1 }, (_, k) => k) })
      )
    );
  }

  stages.push(stage("Print the sorted array", `${PRINT_VERB[lang]} every element: [${arr.join(", ")}].`, L.print, snapshot(arr, { done: arr.map((_, i) => i) }), arr.join(" ")));
  if (PROGRAM_END[lang]) {
    stages.push(stage("End of Program", PROGRAM_END[lang]!, L.end, snapshot(arr, { done: arr.map((_, i) => i) }), arr.join(" ")));
  }

  return stages;
}
