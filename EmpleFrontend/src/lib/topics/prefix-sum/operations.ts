import type { OperationDef } from "@/lib/engine/types";
import type { PrefixSumState, BuildInput, QueryInput } from "./types";
import { runBuild, runQuery } from "./engine";
import { buildCode, queryCode } from "./code";

export const buildOperation: OperationDef<BuildInput, PrefixSumState> = {
  id: "build",
  label: "Build Prefix Sums",
  description: "Build the prefix sum array from the current array, one accumulation at a time.",
  run: runBuild,
  sourceByLanguage: buildCode,
  complexity: { time: { single: "O(n) to build" }, space: "O(n) for the prefix array" },
};

export const queryOperation: OperationDef<QueryInput, PrefixSumState> = {
  id: "query",
  label: "Range Query",
  description: "Answer a range-sum query using the already-built prefix sum array.",
  run: runQuery,
  sourceByLanguage: queryCode,
  complexity: { time: { single: "O(1) per query, after an O(n) build" }, space: "O(1)" },
};
