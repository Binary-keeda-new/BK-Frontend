import type { OperationDef } from "@/lib/engine/types";
import type { SegmentTreeState, BuildInput, QueryInput, UpdateInput } from "./types";
import { runBuild, runQuery, runUpdate } from "./engine";
import { buildCode, queryCode, updateCode } from "./code";

type AnyInput = BuildInput | QueryInput | UpdateInput;

export const segmentTreeOperations: OperationDef<AnyInput, SegmentTreeState>[] = [
  {
    id: "build",
    label: "Build",
    description: "Build a segment tree over the array from scratch, with each node storing the sum of the range it covers.",
    run: (input) => runBuild(input as BuildInput),
    sourceByLanguage: buildCode,
    complexity: { time: { single: "O(n) — n leaves plus n-1 internal nodes, each visited once" }, space: "O(n)" },
  },
  {
    id: "query",
    label: "Range Query",
    description: "Find the sum of a range [l, r] by combining only the nodes needed to exactly cover that range.",
    run: (input) => runQuery(input as QueryInput),
    sourceByLanguage: queryCode,
    complexity: { time: { single: "O(log n)" }, space: "O(log n) recursion depth" },
  },
  {
    id: "update",
    label: "Point Update",
    description: "Change the value at one index, then recompute every ancestor node's sum from that leaf up to the root.",
    run: (input) => runUpdate(input as UpdateInput),
    sourceByLanguage: updateCode,
    complexity: { time: { single: "O(log n)" }, space: "O(log n) recursion depth" },
  },
];
