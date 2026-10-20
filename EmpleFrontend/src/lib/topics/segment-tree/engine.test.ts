import { describe, it, expect } from "vitest";
import { runBuild, runQuery, runUpdate } from "./engine";

function buildTree(array: number[]) {
  const trace = runBuild({ array });
  const last = trace.steps[trace.steps.length - 1];
  return { nodesById: last.state.nodesById, rootId: last.state.rootId, array: last.state.array };
}

function bruteForceSum(array: number[], l: number, r: number) {
  let total = 0;
  for (let i = l; i <= r; i++) total += array[i];
  return total;
}

describe("segment tree", () => {
  const sample = [3, 1, 4, 1, 5, 9, 2, 6];

  it("builds a root whose sum equals the total of the array", () => {
    const { nodesById, rootId } = buildTree(sample);
    expect(nodesById[rootId!].sum).toBe(sample.reduce((a, b) => a + b, 0));
  });

  it("answers range queries matching brute-force sums", () => {
    const { nodesById, rootId } = buildTree(sample);
    const ranges: [number, number][] = [[0, 7], [1, 4], [2, 2], [0, 0], [5, 7]];
    for (const [l, r] of ranges) {
      const trace = runQuery({ array: sample, nodesById, rootId, l, r });
      const last = trace.steps[trace.steps.length - 1];
      expect(last.state.queryResult).toBe(bruteForceSum(sample, l, r));
    }
  });

  it("rejects an invalid range", () => {
    const { nodesById, rootId } = buildTree(sample);
    const trace = runQuery({ array: sample, nodesById, rootId, l: 5, r: 2 });
    expect(trace.steps[0].tag).toBe("error");
  });

  it("updates propagate from leaf to root, and subsequent queries reflect the change", () => {
    const { nodesById, rootId, array } = buildTree(sample);
    const updateTrace = runUpdate({ array, nodesById, rootId, index: 3, value: 100 });
    const updated = updateTrace.steps[updateTrace.steps.length - 1].state;
    expect(updated.array[3]).toBe(100);
    expect(updated.nodesById[updated.rootId!].sum).toBe(sample.reduce((a, b) => a + b, 0) - 1 + 100);

    const queryTrace = runQuery({ array: updated.array, nodesById: updated.nodesById, rootId: updated.rootId, l: 2, r: 4 });
    const result = queryTrace.steps[queryTrace.steps.length - 1].state.queryResult;
    expect(result).toBe(4 + 100 + 5);
  });

  it("rejects building an empty array", () => {
    const trace = runBuild({ array: [] });
    expect(trace.steps[0].tag).toBe("error");
  });
});
