import { describe, it, expect } from "vitest";
import { runBinarySearch, isSorted } from "./engine";

describe("binary search", () => {
  it("finds a value that exists", () => {
    const trace = runBinarySearch({ array: [1, 3, 5, 7, 9, 11], target: 7 });
    const last = trace.steps[trace.steps.length - 1];
    expect(last.tag).toBe("found");
    expect(last.state.foundIndex).toBe(3);
  });

  it("finds the first element", () => {
    const trace = runBinarySearch({ array: [1, 3, 5, 7], target: 1 });
    expect(trace.steps[trace.steps.length - 1].state.foundIndex).toBe(0);
  });

  it("finds the last element", () => {
    const trace = runBinarySearch({ array: [1, 3, 5, 7], target: 7 });
    expect(trace.steps[trace.steps.length - 1].state.foundIndex).toBe(3);
  });

  it("reports not found for a missing value", () => {
    const trace = runBinarySearch({ array: [1, 3, 5, 7], target: 4 });
    const last = trace.steps[trace.steps.length - 1];
    expect(last.tag).toBe("not-found");
    expect(last.state.found).toBe(false);
  });

  it("reports an error for unsorted input instead of a silently wrong answer", () => {
    const trace = runBinarySearch({ array: [5, 1, 3], target: 1 });
    expect(trace.steps[0].tag).toBe("error");
  });

  it("handles an empty array", () => {
    const trace = runBinarySearch({ array: [], target: 1 });
    expect(trace.steps[trace.steps.length - 1].tag).toBe("not-found");
  });

  it("isSorted correctly validates ascending vs. unsorted arrays", () => {
    expect(isSorted([1, 2, 3])).toBe(true);
    expect(isSorted([1, 1, 2])).toBe(true);
    expect(isSorted([])).toBe(true);
    expect(isSorted([3, 1, 2])).toBe(false);
  });
});
