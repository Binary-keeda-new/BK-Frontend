import type { Language } from "@/features/visualizer/lib/topics";
import type { PipelineStage, TreeNode } from "@/features/visualizer/lib/content-types";
import { PRINT_VERB, PROGRAM_END, WRITE_SOURCE, ENTER_MAIN, snapshot, pointer, introStages } from "@/features/visualizer/lib/trace-helpers";

export type HeapType = "min" | "max";

interface HeapConfig {
  type: HeapType;
  cmp: (a: number, b: number) => boolean;
  cmpOp: string;
  extreme: string;
  ExtremeCap: string;
  resultVar: string;
  pickWord: string;
  heapWord: string;
}

function heapConfig(type: HeapType): HeapConfig {
  return type === "min"
    ? { type, cmp: (a, b) => a < b, cmpOp: "<", extreme: "min", ExtremeCap: "Min", resultVar: "minVal", pickWord: "smaller", heapWord: "min-heap" }
    : { type, cmp: (a, b) => a > b, cmpOp: ">", extreme: "max", ExtremeCap: "Max", resultVar: "maxVal", pickWord: "larger", heapWord: "max-heap" };
}

const BASE_HEAP: Record<HeapType, number[]> = {
  min: [1, 3, 2, 7, 8, 4],
  max: [8, 7,4, 3, 1, 2],
};
const INSERT_VALUE: Record<HeapType, number> = { min: 0, max: 10 };

/** Derives the tree-shape view of a heap from an array snapshot (children of i are 2i+1, 2i+2). */
function heapNullNode(id: string): TreeNode {
  return { id, label: "NULL", status: "done", children: [], isNull: true };
}

function heapArrayToTree(values: (number | string)[], active: number[] = [], done: number[] = []): TreeNode | null {
  if (values.length === 0) return null;
  function build(i: number): TreeNode {
    const status: TreeNode["status"] = done.includes(i) ? "done" : active.includes(i) ? "visiting" : "active";
    const l = 2 * i + 1;
    const r = 2 * i + 2;
    const children: TreeNode[] = [l < values.length ? build(l) : heapNullNode(`h${i}-L`), r < values.length ? build(r) : heapNullNode(`h${i}-R`)];
    return { id: `h${i}`, label: String(values[i]), status, value: typeof values[i] === "number" ? (values[i] as number) : undefined, children };
  }
  return build(0);
}

function gstage(
  stageLabel: string,
  detail: string,
  line: number,
  heapSlice: number[],
  opts: { active?: number[]; done?: number[]; pointers?: { label: string; index: number }[]; counters?: { label: string; value: number | string }[] } = {},
  output?: string
): PipelineStage {
  const array = snapshot(heapSlice, opts);
  return {
    stageLabel,
    detail,
    line,
    output,
    array,
    tree: heapArrayToTree(heapSlice, opts.active, opts.done),
  };
}

/* ================================================================
   HEAP INSERT (sift-up / bubble-up)
   ================================================================ */

interface HeapInsertLines {
  enterMain: number;
  declareHeap: number;
  declareValues?: number;
  declareSize?: number;
  appendValue: number;
  sizeIncrement?: number;
  declareI: number;
  whileHeader: number;
  declareParent: number;
  ifCheck: number;
  swapTemp?: number;
  swapA?: number;
  swapB?: number;
  swapCombined?: number;
  updateI: number;
  elseBreak: number;
  print: number;
  methodEnd?: number;
  end?: number;
}

const HEAP_INSERT_LINES: Record<Language, HeapInsertLines> = {
  c: { enterMain: 3, declareHeap: 4, declareSize: 5, appendValue: 7, sizeIncrement: 8, declareI: 10, whileHeader: 11, declareParent: 12, ifCheck: 13, swapTemp: 14, swapA: 15, swapB: 16, updateI: 17, elseBreak: 19, print: 24, end: 27 },
  cpp: { enterMain: 4, declareHeap: 5, declareSize: 6, appendValue: 8, sizeIncrement: 9, declareI: 11, whileHeader: 12, declareParent: 13, ifCheck: 14, swapTemp: 15, swapA: 16, swapB: 17, updateI: 18, elseBreak: 20, print: 25, end: 28 },
  java: { enterMain: 2, declareHeap: 3, declareValues: 4, declareSize: 5, appendValue: 7, sizeIncrement: 8, declareI: 10, whileHeader: 11, declareParent: 12, ifCheck: 13, swapTemp: 14, swapA: 15, swapB: 16, updateI: 17, elseBreak: 19, print: 24, methodEnd: 26, end: 27 },
  python: { enterMain: 17, declareHeap: 2, appendValue: 4, declareI: 6, whileHeader: 7, declareParent: 8, ifCheck: 9, swapCombined: 10, updateI: 11, elseBreak: 13, print: 15, end: 15 },
};

function heapInsertCodeFor(lang: Language, cfg: HeapConfig): string {
  const heap = BASE_HEAP[cfg.type];
  const newVal = INSERT_VALUE[cfg.type];
  const op = cfg.cmpOp;
  if (lang === "c") {
    return `#include <stdio.h>

int main() {
    int heap[10] = {${heap.join(", ")}};
    int size = ${heap.length};

    heap[size] = ${newVal};
    size++;

    int i = size - 1;
    while (i > 0) {
        int parent = (i - 1) / 2;
        if (heap[i] ${op} heap[parent]) {
            int temp = heap[i];
            heap[i] = heap[parent];
            heap[parent] = temp;
            i = parent;
        } else {
            break;
        }
    }

    for (int k = 0; k < size; k++) {
        printf("%d ", heap[k]);
    }
    return 0;
}`;
  }
  if (lang === "cpp") {
    return `#include <iostream>
using namespace std;

int main() {
    int heap[10] = {${heap.join(", ")}};
    int size = ${heap.length};

    heap[size] = ${newVal};
    size++;

    int i = size - 1;
    while (i > 0) {
        int parent = (i - 1) / 2;
        if (heap[i] ${op} heap[parent]) {
            int temp = heap[i];
            heap[i] = heap[parent];
            heap[parent] = temp;
            i = parent;
        } else {
            break;
        }
    }

    for (int k = 0; k < size; k++) {
        cout << heap[k] << " ";
    }
    return 0;
}`;
  }
  if (lang === "java") {
    const assigns = heap.map((v, i) => `heap[${i}] = ${v};`).join(" ");
    return `public class Main {
    public static void main(String[] args) {
        int[] heap = new int[10];
        ${assigns}
        int size = ${heap.length};

        heap[size] = ${newVal};
        size++;

        int i = size - 1;
        while (i > 0) {
            int parent = (i - 1) / 2;
            if (heap[i] ${op} heap[parent]) {
                int temp = heap[i];
                heap[i] = heap[parent];
                heap[parent] = temp;
                i = parent;
            } else {
                break;
            }
        }

        for (int k = 0; k < size; k++) {
            System.out.print(heap[k] + " ");
        }
    }
}`;
  }
  return `def main():
    heap = [${heap.join(", ")}]

    heap.append(${newVal})

    i = len(heap) - 1
    while i > 0:
        parent = (i - 1) // 2
        if heap[i] ${op} heap[parent]:
            heap[i], heap[parent] = heap[parent], heap[i]
            i = parent
        else:
            break

    print(*heap)

main()`;
}

export const heapInsertCode = {
  min: { c: heapInsertCodeFor("c", heapConfig("min")), cpp: heapInsertCodeFor("cpp", heapConfig("min")), java: heapInsertCodeFor("java", heapConfig("min")), python: heapInsertCodeFor("python", heapConfig("min")) },
  max: { c: heapInsertCodeFor("c", heapConfig("max")), cpp: heapInsertCodeFor("cpp", heapConfig("max")), java: heapInsertCodeFor("java", heapConfig("max")), python: heapInsertCodeFor("python", heapConfig("max")) },
} satisfies Record<HeapType, Record<Language, string>>;

export function heapInsertCodeOf(lang: Language, type: HeapType): string {
  return heapInsertCode[type][lang];
}

export function buildHeapInsertTrace(lang: Language, type: HeapType = "min"): PipelineStage[] {
  const cfg = heapConfig(type);
  const L = HEAP_INSERT_LINES[lang];
  const heap = [...BASE_HEAP[type]];
  const stages: PipelineStage[] = [];

  for (const s of introStages(lang, L.enterMain)) stages.push({ ...s, tree: heapArrayToTree(heap) });

  stages.push(gstage("Declare the heap array", `heap = [${heap.join(", ")}], a valid ${cfg.heapWord}: every parent is ${cfg.type === "min" ? "<=" : ">="} its children.`, L.declareHeap, heap));
  if (L.declareValues) {
    stages.push(gstage("Assign the initial values", "Each starting element is written into the array individually.", L.declareValues, heap));
  }
  if (L.declareSize) {
    stages.push(gstage("Declare size", `size = ${heap.length} tracks how many slots are currently in use.`, L.declareSize, heap));
  }

  const newValue = INSERT_VALUE[type];
  heap.push(newValue);
  stages.push(gstage(`Append ${newValue} at the end`, `The new value is placed at the first free slot, index ${heap.length - 1}: [${heap.join(", ")}]. It is NOT yet in the correct position.`, L.appendValue, heap, { active: [heap.length - 1], counters: [{ label: "new value", value: newValue }] }));
  if (L.sizeIncrement) {
    stages.push(gstage("size++", `size grows to ${heap.length}.`, L.sizeIncrement, heap, { active: [heap.length - 1] }));
  }

  let i = heap.length - 1;
  stages.push(gstage(`i = ${i}`, `i starts at the index of the newly appended value, the one that might be out of place.`, L.declareI, heap, { active: [i], pointers: [pointer("i", i)], counters: [{ label: "i", value: i }] }));

  while (i > 0) {
    stages.push(gstage(`while (i > 0): i = ${i}`, `i = ${i} is still > 0, so there could still be a parent above it to compare against.`, L.whileHeader, heap, { active: [i], pointers: [pointer("i", i)], counters: [{ label: "i", value: i }] }));
    const parent = Math.floor((i - 1) / 2);
    stages.push(
      gstage(
        `parent = (${i} - 1) / 2 = ${parent}`,
        `Index ${parent} holds the parent of index ${i} in this array-as-complete-tree layout.`,
        L.declareParent,
        heap,
        { active: [i, parent], pointers: [pointer("i", i), pointer("parent", parent)], counters: [{ label: "i", value: i }, { label: "parent", value: parent }] }
      )
    );

    const shouldSwap = cfg.cmp(heap[i], heap[parent]);
    stages.push(
      gstage(
        `if (heap[${i}] ${cfg.cmpOp} heap[${parent}])`,
        `heap[i]=${heap[i]}, heap[parent]=${heap[parent]}. ${shouldSwap ? `${heap[i]} is ${cfg.pickWord} than ${heap[parent]}: the ${cfg.heapWord} property is violated here, swap them and keep bubbling up.` : `the ${cfg.heapWord} property already holds, stop.`}`,
        L.ifCheck,
        heap,
        { active: [i, parent], pointers: [pointer("i", i), pointer("parent", parent)], counters: [{ label: "heap[i]", value: heap[i] }, { label: "heap[parent]", value: heap[parent] }] }
      )
    );

    if (shouldSwap) {
      if (L.swapTemp) {
        stages.push(gstage(`temp = heap[${i}]`, `${heap[i]} is saved before it's overwritten.`, L.swapTemp, heap, { active: [i, parent], counters: [{ label: "temp", value: heap[i] }] }));
        const tmp = heap[i];
        heap[i] = heap[parent];
        stages.push(gstage(`heap[${i}] = heap[${parent}]`, `heap now reads [${heap.join(", ")}].`, L.swapA!, heap, { active: [i, parent] }));
        heap[parent] = tmp;
        stages.push(gstage(`heap[${parent}] = temp`, `The swap completes: [${heap.join(", ")}].`, L.swapB!, heap, { active: [i, parent] }));
      } else {
        const tmp = heap[i];
        heap[i] = heap[parent];
        heap[parent] = tmp;
        stages.push(gstage(`heap[${i}], heap[${parent}] = heap[${parent}], heap[${i}]`, `The two values trade places in one step: [${heap.join(", ")}].`, L.swapCombined!, heap, { active: [i, parent] }));
      }
      i = parent;
      stages.push(gstage(`i = ${parent}`, `i moves up to ${parent}, continue checking against ITS parent.`, L.updateI, heap, { active: [i], pointers: [pointer("i", i)], counters: [{ label: "i", value: i }] }));
    } else {
      stages.push(gstage("break", "The new value is now in its correct position, sift-up is complete.", L.elseBreak, heap, { active: [i] }));
      break;
    }
  }
  if (i === 0) {
    stages.push(gstage("Loop condition: i > 0 is false", "i has reached the root (index 0), there is no parent left to compare against, sift-up stops.", L.whileHeader, heap, { active: [0] }));
  }

  stages.push(gstage("Print the heap", `${PRINT_VERB[lang]} every slot: [${heap.join(", ")}].`, L.print, heap, { done: heap.map((_, idx) => idx) }, heap.join(" ")));
  if (L.methodEnd) {
    stages.push(gstage("End of main()", "The method body is complete.", L.methodEnd, heap, { done: heap.map((_, idx) => idx) }, heap.join(" ")));
  }
  if (PROGRAM_END[lang] && L.end) {
    stages.push(gstage("End of Program", PROGRAM_END[lang]!, L.end, heap, { done: heap.map((_, idx) => idx) }, heap.join(" ")));
  }

  return stages;
}

/* ================================================================
   HEAP EXTRACT (sift-down / bubble-down) — works for min or max
   ================================================================ */

interface HeapExtractLines {
  enterMain: number;
  declareHeap: number;
  declareValues?: number;
  declareSize: number;
  saveResult: number;
  promoteLast: number;
  decrementSize: number;
  declareI: number;
  whileHeader: number;
  declareLeft: number;
  declareRight: number;
  declareBest: number;
  checkLeft: number;
  setBestLeft: number;
  checkRight: number;
  setBestRight: number;
  checkStop: number;
  breakStage: number;
  swapTemp?: number;
  swapA?: number;
  swapB?: number;
  swapCombined?: number;
  updateI: number;
  print: number;
  methodEnd?: number;
  end?: number;
}

const HEAP_EXTRACT_LINES: Record<Language, HeapExtractLines> = {
  c: { enterMain: 3, declareHeap: 4, declareSize: 5, saveResult: 7, promoteLast: 8, decrementSize: 9, declareI: 11, whileHeader: 12, declareLeft: 13, declareRight: 14, declareBest: 15, checkLeft: 16, setBestLeft: 17, checkRight: 19, setBestRight: 20, checkStop: 22, breakStage: 23, swapTemp: 25, swapA: 26, swapB: 27, updateI: 28, print: 31, end: 33 },
  cpp: { enterMain: 4, declareHeap: 5, declareSize: 6, saveResult: 8, promoteLast: 9, decrementSize: 10, declareI: 12, whileHeader: 13, declareLeft: 14, declareRight: 15, declareBest: 16, checkLeft: 17, setBestLeft: 18, checkRight: 20, setBestRight: 21, checkStop: 23, breakStage: 24, swapTemp: 26, swapA: 27, swapB: 28, updateI: 29, print: 32, end: 34 },
  java: { enterMain: 2, declareHeap: 3, declareValues: 4, declareSize: 5, saveResult: 7, promoteLast: 8, decrementSize: 9, declareI: 11, whileHeader: 12, declareLeft: 13, declareRight: 14, declareBest: 15, checkLeft: 16, setBestLeft: 17, checkRight: 19, setBestRight: 20, checkStop: 22, breakStage: 23, swapTemp: 25, swapA: 26, swapB: 27, updateI: 28, print: 31, methodEnd: 32, end: 33 },
  python: { enterMain: 25, declareHeap: 2, declareSize: 3, saveResult: 5, promoteLast: 6, decrementSize: 7, declareI: 9, whileHeader: 10, declareLeft: 11, declareRight: 12, declareBest: 13, checkLeft: 14, setBestLeft: 15, checkRight: 16, setBestRight: 17, checkStop: 18, breakStage: 19, swapCombined: 20, updateI: 21, print: 23, end: 23 },
};

function heapExtractCodeFor(lang: Language, cfg: HeapConfig): string {
  const heap = BASE_HEAP[cfg.type];
  const op = cfg.cmpOp;
  const rv = cfg.resultVar;
  const best = cfg.type === "min" ? "smallest" : "largest";
  if (lang === "c") {
    return `#include <stdio.h>

int main() {
    int heap[${heap.length}] = {${heap.join(", ")}};
    int size = ${heap.length};

    int ${rv} = heap[0];
    heap[0] = heap[size - 1];
    size--;

    int i = 0;
    while (1) {
        int left = 2 * i + 1;
        int right = 2 * i + 2;
        int ${best} = i;
        if (left < size && heap[left] ${op} heap[${best}]) {
            ${best} = left;
        }
        if (right < size && heap[right] ${op} heap[${best}]) {
            ${best} = right;
        }
        if (${best} == i) {
            break;
        }
        int temp = heap[i];
        heap[i] = heap[${best}];
        heap[${best}] = temp;
        i = ${best};
    }

    printf("%d\\n", ${rv});
    return 0;
}`;
  }
  if (lang === "cpp") {
    return `#include <iostream>
using namespace std;

int main() {
    int heap[${heap.length}] = {${heap.join(", ")}};
    int size = ${heap.length};

    int ${rv} = heap[0];
    heap[0] = heap[size - 1];
    size--;

    int i = 0;
    while (true) {
        int left = 2 * i + 1;
        int right = 2 * i + 2;
        int ${best} = i;
        if (left < size && heap[left] ${op} heap[${best}]) {
            ${best} = left;
        }
        if (right < size && heap[right] ${op} heap[${best}]) {
            ${best} = right;
        }
        if (${best} == i) {
            break;
        }
        int temp = heap[i];
        heap[i] = heap[${best}];
        heap[${best}] = temp;
        i = ${best};
    }

    cout << ${rv} << endl;
    return 0;
}`;
  }
  if (lang === "java") {
    const assigns = heap.map((v, i) => `heap[${i}] = ${v};`).join(" ");
    return `public class Main {
    public static void main(String[] args) {
        int[] heap = new int[${heap.length}];
        ${assigns}
        int size = ${heap.length};

        int ${rv} = heap[0];
        heap[0] = heap[size - 1];
        size--;

        int i = 0;
        while (true) {
            int left = 2 * i + 1;
            int right = 2 * i + 2;
            int ${best} = i;
            if (left < size && heap[left] ${op} heap[${best}]) {
                ${best} = left;
            }
            if (right < size && heap[right] ${op} heap[${best}]) {
                ${best} = right;
            }
            if (${best} == i) {
                break;
            }
            int temp = heap[i];
            heap[i] = heap[${best}];
            heap[${best}] = temp;
            i = ${best};
        }

        System.out.println(${rv});
    }
}`;
  }
  return `def main():
    heap = [${heap.join(", ")}]
    size = ${heap.length}

    ${rv} = heap[0]
    heap[0] = heap[size - 1]
    size -= 1

    i = 0
    while True:
        left = 2 * i + 1
        right = 2 * i + 2
        ${best} = i
        if left < size and heap[left] ${op} heap[${best}]:
            ${best} = left
        if right < size and heap[right] ${op} heap[${best}]:
            ${best} = right
        if ${best} == i:
            break
        heap[i], heap[${best}] = heap[${best}], heap[i]
        i = ${best}

    print(${rv})

main()`;
}

export const heapExtractCode = {
  min: { c: heapExtractCodeFor("c", heapConfig("min")), cpp: heapExtractCodeFor("cpp", heapConfig("min")), java: heapExtractCodeFor("java", heapConfig("min")), python: heapExtractCodeFor("python", heapConfig("min")) },
  max: { c: heapExtractCodeFor("c", heapConfig("max")), cpp: heapExtractCodeFor("cpp", heapConfig("max")), java: heapExtractCodeFor("java", heapConfig("max")), python: heapExtractCodeFor("python", heapConfig("max")) },
} satisfies Record<HeapType, Record<Language, string>>;

export function heapExtractCodeOf(lang: Language, type: HeapType): string {
  return heapExtractCode[type][lang];
}

export function buildHeapExtractTrace(lang: Language, type: HeapType = "min"): PipelineStage[] {
  const cfg = heapConfig(type);
  const L = HEAP_EXTRACT_LINES[lang];
  let heap = [...BASE_HEAP[type]];
  let size = heap.length;
  const stages: PipelineStage[] = [];

  for (const s of introStages(lang, L.enterMain)) stages.push({ ...s, tree: heapArrayToTree(heap) });

  stages.push(gstage("Declare the heap array", `heap = [${heap.join(", ")}], a valid ${cfg.heapWord}.`, L.declareHeap, heap));
  if (L.declareValues) {
    stages.push(gstage("Assign the initial values", "Each starting element is written into the array individually.", L.declareValues, heap));
  }
  stages.push(gstage("Declare size", `size = ${size} tracks how many slots are currently in use.`, L.declareSize, heap));

  const resultVal = heap[0];
  stages.push(gstage(`${cfg.resultVar} = heap[0] = ${resultVal}`, `The root of a ${cfg.heapWord} is always its ${cfg.extreme}imum value, ${resultVal} is saved to return at the end.`, L.saveResult, heap.slice(0, size), { active: [0], counters: [{ label: cfg.resultVar, value: resultVal }] }));

  heap[0] = heap[size - 1];
  stages.push(gstage(`heap[0] = heap[${size - 1}]`, `The LAST element (${heap[0]}) is moved into the now-empty root slot: [${heap.slice(0, size).join(", ")}]. This keeps the tree complete (no gaps) but likely breaks the ${cfg.heapWord} property at the root.`, L.promoteLast, heap.slice(0, size), { active: [0], counters: [{ label: cfg.resultVar, value: resultVal }] }));
  size--;
  stages.push(gstage("size--", `size shrinks to ${size}, the old last slot is no longer part of the heap.`, L.decrementSize, heap.slice(0, size), { active: [0], counters: [{ label: cfg.resultVar, value: resultVal }] }));

  let i = 0;
  stages.push(gstage("i = 0", "Sift-down starts at the root, where the displaced value now sits.", L.declareI, heap.slice(0, size), { active: [0], pointers: [pointer("i", 0)], counters: [{ label: cfg.resultVar, value: resultVal }, { label: "i", value: 0 }] }));

  while (true) {
    stages.push(gstage(`while (true): i = ${i}`, "Keep sifting down until the heap property is restored or there are no more children.", L.whileHeader, heap.slice(0, size), { active: [i], pointers: [pointer("i", i)], counters: [{ label: "i", value: i }] }));
    const left = 2 * i + 1;
    const right = 2 * i + 2;
    stages.push(gstage(`left = ${left}`, `Index ${left} would be i's left child, if it exists.`, L.declareLeft, heap.slice(0, size), { active: [i], counters: [{ label: "i", value: i }, { label: "left", value: left }] }));
    stages.push(gstage(`right = ${right}`, `Index ${right} would be i's right child, if it exists.`, L.declareRight, heap.slice(0, size), { active: [i], counters: [{ label: "i", value: i }, { label: "left", value: left }, { label: "right", value: right }] }));
    let best = i;
    const bestLabel = cfg.type === "min" ? "smallest" : "largest";
    stages.push(gstage(`${bestLabel} = ${i}`, `Assume, for now, that i itself is the ${cfg.extreme === "min" ? "smallest" : "largest"} of the three.`, L.declareBest, heap.slice(0, size), { active: [i], pointers: [pointer("i", i), pointer(bestLabel, best)], counters: [{ label: "i", value: i }, { label: bestLabel, value: best }] }));

    const leftExists = left < size;
    const leftWins = leftExists && cfg.cmp(heap[left], heap[best]);
    stages.push(
      gstage(
        `if (left < size && heap[left] ${cfg.cmpOp} heap[${bestLabel}])`,
        !leftExists ? `left (${left}) < size (${size}) is false, there's no left child, skip.` : `heap[left]=${heap[left]}, heap[${bestLabel}]=${heap[best]}: ${leftWins ? `the left child is ${cfg.pickWord}.` : "not better, keep as-is."}`,
        L.checkLeft,
        heap.slice(0, size),
        { active: leftExists ? [i, left, best] : [i, best], pointers: [pointer("i", i), pointer(bestLabel, best)], counters: [{ label: "i", value: i }, { label: bestLabel, value: best }] }
      )
    );
    if (leftWins) {
      best = left;
      stages.push(gstage(`${bestLabel} = ${left}`, `The left child (value ${heap[left]}) is now the ${cfg.extreme} candidate.`, L.setBestLeft, heap.slice(0, size), { active: [i, best], pointers: [pointer("i", i), pointer(bestLabel, best)], counters: [{ label: "i", value: i }, { label: bestLabel, value: best }] }));
    }

    const rightExists = right < size;
    const rightWins = rightExists && cfg.cmp(heap[right], heap[best]);
    stages.push(
      gstage(
        `if (right < size && heap[right] ${cfg.cmpOp} heap[${bestLabel}])`,
        !rightExists ? `right (${right}) < size (${size}) is false, there's no right child, skip.` : `heap[right]=${heap[right]}, heap[${bestLabel}]=${heap[best]}: ${rightWins ? `the right child is ${cfg.pickWord}.` : "not better, keep as-is."}`,
        L.checkRight,
        heap.slice(0, size),
        { active: rightExists ? [i, right, best] : [i, best], pointers: [pointer("i", i), pointer(bestLabel, best)], counters: [{ label: "i", value: i }, { label: bestLabel, value: best }] }
      )
    );
    if (rightWins) {
      best = right;
      stages.push(gstage(`${bestLabel} = ${right}`, `The right child (value ${heap[right]}) is now the ${cfg.extreme} candidate.`, L.setBestRight, heap.slice(0, size), { active: [i, best], pointers: [pointer("i", i), pointer(bestLabel, best)], counters: [{ label: "i", value: i }, { label: bestLabel, value: best }] }));
    }

    const stop = best === i;
    stages.push(
      gstage(
        `if (${bestLabel} == i)`,
        stop ? `${bestLabel} (${best}) == i (${i}): neither child wins, the heap property already holds here, stop.` : `${bestLabel} (${best}) != i (${i}): a child beats its parent, swap and keep sifting down.`,
        L.checkStop,
        heap.slice(0, size),
        { active: [i, best], pointers: [pointer("i", i), pointer(bestLabel, best)], counters: [{ label: "i", value: i }, { label: bestLabel, value: best }] }
      )
    );

    if (stop) {
      stages.push(gstage("break", `The displaced value is now in its correct position, sift-down is complete.`, L.breakStage, heap.slice(0, size), { active: [i] }));
      break;
    }

    if (L.swapTemp) {
      stages.push(gstage(`temp = heap[${i}]`, `${heap[i]} is saved before it's overwritten.`, L.swapTemp, heap.slice(0, size), { active: [i, best], counters: [{ label: "temp", value: heap[i] }] }));
      const tmp = heap[i];
      heap[i] = heap[best];
      stages.push(gstage(`heap[${i}] = heap[${best}]`, `heap now reads [${heap.slice(0, size).join(", ")}].`, L.swapA!, heap.slice(0, size), { active: [i, best] }));
      heap[best] = tmp;
      stages.push(gstage(`heap[${best}] = temp`, `The swap completes: [${heap.slice(0, size).join(", ")}].`, L.swapB!, heap.slice(0, size), { active: [i, best] }));
    } else {
      const tmp = heap[i];
      heap[i] = heap[best];
      heap[best] = tmp;
      stages.push(gstage(`heap[${i}], heap[${best}] = heap[${best}], heap[${i}]`, `The two values trade places in one step: [${heap.slice(0, size).join(", ")}].`, L.swapCombined!, heap.slice(0, size), { active: [i, best] }));
    }
    i = best;
    stages.push(gstage(`i = ${best}`, `i moves down to ${best}, continue sifting from there.`, L.updateI, heap.slice(0, size), { active: [i], pointers: [pointer("i", i)], counters: [{ label: "i", value: i }] }));
  }

  stages.push(
    gstage(
      `Print the extracted ${cfg.extreme}imum`,
      `${PRINT_VERB[lang]} the value removed from the heap: ${resultVal}. The heap array is now [${heap.slice(0, size).join(", ")}].`,
      L.print,
      heap.slice(0, size),
      { done: heap.slice(0, size).map((_, idx) => idx) },
      String(resultVal)
    )
  );
  if (L.methodEnd) {
    stages.push(gstage("End of main()", "The method body is complete.", L.methodEnd, heap.slice(0, size), { done: heap.slice(0, size).map((_, idx) => idx) }, String(resultVal)));
  }
  if (PROGRAM_END[lang] && L.end) {
    stages.push(gstage("End of Program", PROGRAM_END[lang]!, L.end, heap.slice(0, size), { done: heap.slice(0, size).map((_, idx) => idx) }, String(resultVal)));
  }

  return stages;
}

/** @deprecated kept for backward compatibility with any earlier import sites; prefer buildHeapExtractTrace */
export const buildHeapExtractMinTrace = (lang: Language) => buildHeapExtractTrace(lang, "min");
/** @deprecated kept for backward compatibility with any earlier import sites; prefer heapExtractCodeOf */
export const heapExtractMinCode = heapExtractCode.min;
