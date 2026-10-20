import { describe, it, expect } from "vitest";
import { runInsert, runSearch, runDelete } from "./engine";
import type { RBNode } from "./types";

function colorOf(nodesById: Record<number, RBNode>, id: number | null): "red" | "black" {
  return id === null ? "black" : nodesById[id].color;
}

/** Walks the whole tree verifying every Red-Black invariant: root is black,
 * no red node has a red child, every path from a node to its descendant
 * leaves passes through the same number of black nodes, BST ordering holds,
 * and parent pointers are consistent. */
function checkInvariants(nodesById: Record<number, RBNode>, rootId: number | null): void {
  if (rootId === null) return;
  expect(nodesById[rootId].color).toBe("black");
  expect(nodesById[rootId].parent).toBeNull();

  function check(id: number | null): number {
    if (id === null) return 1;
    const n = nodesById[id];
    if (n.color === "red") {
      expect(colorOf(nodesById, n.left)).toBe("black");
      expect(colorOf(nodesById, n.right)).toBe("black");
    }
    if (n.left !== null) {
      expect(nodesById[n.left].value).toBeLessThan(n.value);
      expect(nodesById[n.left].parent).toBe(id);
    }
    if (n.right !== null) {
      expect(nodesById[n.right].value).toBeGreaterThan(n.value);
      expect(nodesById[n.right].parent).toBe(id);
    }
    const leftBH = check(n.left);
    const rightBH = check(n.right);
    expect(leftBH).toBe(rightBH);
    return leftBH + (n.color === "black" ? 1 : 0);
  }

  check(rootId);
}

function inorderValues(nodesById: Record<number, RBNode>, rootId: number | null): number[] {
  const out: number[] = [];
  function visit(id: number | null) {
    if (id === null) return;
    visit(nodesById[id].left);
    out.push(nodesById[id].value);
    visit(nodesById[id].right);
  }
  visit(rootId);
  return out;
}

describe("red-black tree", () => {
  it("inserts a single value as a black root", () => {
    const trace = runInsert({ nodesById: {}, rootId: null, value: 10, newId: 1 });
    const last = trace.steps[trace.steps.length - 1];
    expect(last.state.rootId).toBe(1);
    expect(last.state.nodesById[1].color).toBe("black");
  });

  it("treats inserting a duplicate value as a no-op", () => {
    let trace = runInsert({ nodesById: {}, rootId: null, value: 10, newId: 1 });
    let last = trace.steps[trace.steps.length - 1];
    trace = runInsert({ nodesById: last.state.nodesById, rootId: last.state.rootId, value: 10, newId: 2 });
    last = trace.steps[trace.steps.length - 1];
    expect(Object.keys(last.state.nodesById)).toHaveLength(1);
  });

  it("finds a present value and reports an absent one as not found", () => {
    let nodesById: Record<number, RBNode> = {};
    let rootId: number | null = null;
    [10, 5, 15].forEach((v, i) => {
      const trace = runInsert({ nodesById, rootId, value: v, newId: i + 1 });
      const last = trace.steps[trace.steps.length - 1];
      nodesById = last.state.nodesById;
      rootId = last.state.rootId;
    });
    expect(runSearch({ nodesById, rootId, target: 5 }).steps.at(-1)!.tag).toBe("found");
    expect(runSearch({ nodesById, rootId, target: 999 }).steps.at(-1)!.tag).toBe("not-found");
  });

  it("deleting from an empty tree reports not-found, not a crash", () => {
    const trace = runDelete({ nodesById: {}, rootId: null, value: 5 });
    expect(trace.steps.at(-1)!.tag).toBe("not-found");
  });

  it("maintains every Red-Black invariant across randomized insert and delete sequences", () => {
    let nextId = 1;
    for (let trial = 0; trial < 40; trial++) {
      let nodesById: Record<number, RBNode> = {};
      let rootId: number | null = null;

      const universe = Array.from({ length: 20 }, (_, i) => i);
      for (let i = universe.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [universe[i], universe[j]] = [universe[j], universe[i]];
      }

      const present = new Set<number>();
      for (const v of universe) {
        const trace = runInsert({ nodesById, rootId, value: v, newId: nextId++ });
        const last = trace.steps[trace.steps.length - 1];
        nodesById = last.state.nodesById;
        rootId = last.state.rootId;
        present.add(v);
        checkInvariants(nodesById, rootId);
        expect(inorderValues(nodesById, rootId)).toEqual([...present].sort((a, b) => a - b));
      }

      const deleteOrder = [...universe];
      for (let i = deleteOrder.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [deleteOrder[i], deleteOrder[j]] = [deleteOrder[j], deleteOrder[i]];
      }
      for (const v of deleteOrder) {
        const trace = runDelete({ nodesById, rootId, value: v });
        const last = trace.steps[trace.steps.length - 1];
        nodesById = last.state.nodesById;
        rootId = last.state.rootId;
        present.delete(v);
        checkInvariants(nodesById, rootId);
        expect(inorderValues(nodesById, rootId)).toEqual([...present].sort((a, b) => a - b));
      }
    }
  });
});
