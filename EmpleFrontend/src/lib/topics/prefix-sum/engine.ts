import type { ExecutionStep, ExecutionTrace } from "@/lib/engine/types";
import type { PrefixSumState, BuildInput, QueryInput } from "./types";

function step(
  array: number[],
  prefix: number[],
  tag: string,
  explanation: string,
  activeIndex: number | null = null,
  queryRange: [number, number] | null = null,
  queryResult: number | null = null,
  isFinal = false
): ExecutionStep<PrefixSumState> {
  return { state: { array: [...array], prefix: [...prefix], activeIndex, queryRange, queryResult }, tag, explanation, isFinal };
}

export function runBuild(input: BuildInput): ExecutionTrace<PrefixSumState> {
  const arr = input.array;
  const n = arr.length;
  const steps: ExecutionStep<PrefixSumState>[] = [];

  if (n === 0) {
    steps.push(step([], [], "error", "Array is empty — nothing to build.", null, null, null, true));
    return { operationLabel: "Build Prefix Sums", steps };
  }

  const prefix: number[] = [arr[0]];
  steps.push(step(arr, prefix, "init", `prefix[0] = arr[0] = ${arr[0]}.`, 0));

  for (let i = 1; i < n; i++) {
    prefix.push(prefix[i - 1] + arr[i]);
    steps.push(step(arr, prefix, "accumulate", `prefix[${i}] = prefix[${i - 1}] + arr[${i}] = ${prefix[i - 1]} + ${arr[i]} = ${prefix[i]}.`, i));
  }

  steps.push(step(arr, prefix, "done", `Prefix sum array built: [${prefix.join(", ")}].`, null, null, null, true));
  return { operationLabel: "Build Prefix Sums", steps };
}

export function runQuery(input: QueryInput): ExecutionTrace<PrefixSumState> {
  const { array, prefix, left, right } = input;
  const steps: ExecutionStep<PrefixSumState>[] = [];

  if (prefix.length !== array.length) {
    steps.push(step(array, prefix, "error", "Build the prefix sum array first, then run a query.", null, null, null, true));
    return { operationLabel: "Range Query", steps };
  }
  if (left < 0 || right >= array.length || left > right) {
    steps.push(step(array, prefix, "error", `Invalid range [${left}, ${right}] for an array of length ${array.length}.`, null, null, null, true));
    return { operationLabel: "Range Query", steps };
  }

  steps.push(step(array, prefix, "start", `Querying the sum of range [${left}, ${right}].`, null, [left, right]));

  const rightSum = prefix[right];
  const leftSum = left > 0 ? prefix[left - 1] : 0;
  const result = rightSum - leftSum;
  const formula = left > 0 ? `prefix[${right}] - prefix[${left - 1}] = ${rightSum} - ${leftSum}` : `prefix[${right}] (left is 0, no subtraction needed)`;

  steps.push(step(array, prefix, "formula", `sum(${left}, ${right}) = ${formula} = ${result}.`, null, [left, right], result, true));
  return { operationLabel: "Range Query", steps };
}
