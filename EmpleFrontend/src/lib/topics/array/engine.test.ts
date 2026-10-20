import { describe, it, expect } from "vitest";
import { runInsert, runDelete, runUpdate } from "./engine";

function finalArray(trace: ReturnType<typeof runInsert>) {
  return trace.steps[trace.steps.length - 1].state.array;
}

describe("array insert", () => {
  it("inserts at the beginning", () => {
    const trace = runInsert({ array: [1, 2, 3], capacity: 8, index: 0, value: 99 });
    expect(finalArray(trace)).toEqual([99, 1, 2, 3]);
  });

  it("inserts in the middle", () => {
    const trace = runInsert({ array: [1, 2, 3, 4], capacity: 8, index: 2, value: 99 });
    expect(finalArray(trace)).toEqual([1, 2, 99, 3, 4]);
  });

  it("inserts at the end (append)", () => {
    const trace = runInsert({ array: [1, 2, 3], capacity: 8, index: 3, value: 99 });
    expect(finalArray(trace)).toEqual([1, 2, 3, 99]);
  });

  it("grows capacity when the array is full", () => {
    const trace = runInsert({ array: [1, 2, 3, 4], capacity: 4, index: 4, value: 5 });
    const last = trace.steps[trace.steps.length - 1];
    expect(last.state.array).toEqual([1, 2, 3, 4, 5]);
    expect(last.state.capacity).toBe(8);
    expect(trace.steps.some((s) => s.tag === "grow")).toBe(true);
  });

  it("rejects an out-of-bounds index", () => {
    const trace = runInsert({ array: [1, 2, 3], capacity: 8, index: 10, value: 1 });
    expect(trace.steps[trace.steps.length - 1].tag).toBe("error");
    expect(trace.steps.length).toBe(1);
  });

  it("handles inserting into an empty array", () => {
    const trace = runInsert({ array: [], capacity: 8, index: 0, value: 42 });
    expect(finalArray(trace)).toEqual([42]);
  });
});

describe("array delete", () => {
  it("deletes from the beginning", () => {
    const trace = runDelete({ array: [1, 2, 3], capacity: 8, index: 0 });
    expect(finalArray(trace)).toEqual([2, 3]);
  });

  it("deletes from the middle", () => {
    const trace = runDelete({ array: [1, 2, 3, 4], capacity: 8, index: 1 });
    expect(finalArray(trace)).toEqual([1, 3, 4]);
  });

  it("deletes from the end", () => {
    const trace = runDelete({ array: [1, 2, 3], capacity: 8, index: 2 });
    expect(finalArray(trace)).toEqual([1, 2]);
  });

  it("rejects deleting from an empty array", () => {
    const trace = runDelete({ array: [], capacity: 8, index: 0 });
    expect(trace.steps[0].tag).toBe("error");
  });

  it("rejects an out-of-bounds index", () => {
    const trace = runDelete({ array: [1, 2, 3], capacity: 8, index: 5 });
    expect(trace.steps[0].tag).toBe("error");
  });
});

describe("array update", () => {
  it("overwrites the value at a valid index", () => {
    const trace = runUpdate({ array: [1, 2, 3], capacity: 8, index: 1, value: 99 });
    expect(finalArray(trace)).toEqual([1, 99, 3]);
  });

  it("rejects an out-of-bounds index", () => {
    const trace = runUpdate({ array: [1, 2, 3], capacity: 8, index: 3, value: 99 });
    expect(trace.steps[0].tag).toBe("error");
  });
});
