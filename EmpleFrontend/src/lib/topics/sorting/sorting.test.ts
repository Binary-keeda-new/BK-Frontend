import { describe, it, expect } from "vitest";
import { runBubbleSort } from "./bubble";
import { runInsertionSort } from "./insertion";
import { runSelectionSort } from "./selection";
import { runMergeSort } from "./merge";
import { runQuickSort } from "./quick";
import { runRadixSort } from "./radix";
import { runHeapSort } from "./heapsort";

const ALGORITHMS = [
  { name: "Bubble Sort", run: runBubbleSort },
  { name: "Insertion Sort", run: runInsertionSort },
  { name: "Selection Sort", run: runSelectionSort },
  { name: "Merge Sort", run: runMergeSort },
  { name: "Quick Sort", run: runQuickSort },
  { name: "Heap Sort", run: runHeapSort },
];

function finalArray(run: (input: { array: number[] }) => { steps: { state: { array: number[] } }[] }, array: number[]) {
  const trace = run({ array });
  return trace.steps[trace.steps.length - 1].state.array;
}

describe.each(ALGORITHMS)("$name", ({ run }: { name: string; run: any }) => {
  it("sorts a typical unsorted array", () => {
    expect(finalArray(run, [5, 3, 8, 1, 9, 2])).toEqual([1, 2, 3, 5, 8, 9]);
  });

  it("handles an already-sorted array", () => {
    expect(finalArray(run, [1, 2, 3, 4, 5])).toEqual([1, 2, 3, 4, 5]);
  });

  it("handles a reverse-sorted array", () => {
    expect(finalArray(run, [5, 4, 3, 2, 1])).toEqual([1, 2, 3, 4, 5]);
  });

  it("handles duplicate values", () => {
    expect(finalArray(run, [4, 2, 4, 1, 2, 4])).toEqual([1, 2, 2, 4, 4, 4]);
  });

  it("handles a single-element array", () => {
    expect(finalArray(run, [42])).toEqual([42]);
  });

  it("handles an empty array", () => {
    expect(finalArray(run, [])).toEqual([]);
  });

  it("marks every index as sorted in the final step", () => {
    const trace = run({ array: [3, 1, 2] });
    const last = trace.steps[trace.steps.length - 1];
    expect(last.isFinal).toBe(true);
    expect(last.state.sortedIndices.slice().sort()).toEqual([0, 1, 2]);
  });
});

describe("Radix Sort", () => {
  it("sorts non-negative integers of varying digit lengths", () => {
    expect(finalArray(runRadixSort, [170, 45, 75, 90, 802, 24, 2, 66])).toEqual([2, 24, 45, 66, 75, 90, 170, 802]);
  });

  it("handles an empty array", () => {
    expect(finalArray(runRadixSort, [])).toEqual([]);
  });

  it("handles all-zero input", () => {
    expect(finalArray(runRadixSort, [0, 0, 0])).toEqual([0, 0, 0]);
  });

  it("rejects negative numbers with a validation error, not silent wrong output", () => {
    const trace = runRadixSort({ array: [3, -1, 2] });
    const last = trace.steps[trace.steps.length - 1];
    expect(last.tag).toBe("error");
    expect(last.isFinal).toBe(true);
  });

  it("rejects non-integer values", () => {
    const trace = runRadixSort({ array: [3, 1.5, 2] });
    expect(trace.steps[trace.steps.length - 1].tag).toBe("error");
  });
});
