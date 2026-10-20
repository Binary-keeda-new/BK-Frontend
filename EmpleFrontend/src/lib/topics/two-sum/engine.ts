import type { ExecutionStep, ExecutionTrace, OperationDef } from "@/lib/engine/types";
import type { TwoSumState, TwoSumInput } from "./types";

function step(
  array: number[],
  target: number,
  currentIndex: number | null,
  complement: number | null,
  seenValues: number[],
  foundIndices: [number, number] | null,
  tag: string,
  explanation: string,
  isFinal = false
): ExecutionStep<TwoSumState> {
  return { state: { array: [...array], target, currentIndex, complement, seenValues: [...seenValues], foundIndices }, tag, explanation, isFinal };
}

export function runTwoSum(input: TwoSumInput): ExecutionTrace<TwoSumState> {
  const { array, target } = input;
  const steps: ExecutionStep<TwoSumState>[] = [];
  const seen = new Map<number, number>();

  steps.push(step(array, target, null, null, [], null, "start", `Looking for two numbers in [${array.join(", ")}] that add up to ${target}.`));

  for (let i = 0; i < array.length; i++) {
    const complement = target - array[i];
    steps.push(step(array, target, i, complement, [...seen.keys()], null, "check", `At index ${i} (${array[i]}): need a previous number equal to ${target} − ${array[i]} = ${complement}.`));
    if (seen.has(complement)) {
      const j = seen.get(complement)!;
      steps.push(step(array, target, i, complement, [...seen.keys()], [j, i], "found", `Found it — index ${j} (${complement}) was seen earlier. ${array[j]} + ${array[i]} = ${target}.`, true));
      return { operationLabel: "Two Sum", steps };
    }
    seen.set(array[i], i);
    steps.push(step(array, target, i, complement, [...seen.keys()], null, "record", `No match yet — remember ${array[i]} at index ${i}.`));
  }

  steps.push(step(array, target, null, null, [...seen.keys()], null, "not-found", "No two numbers in the array add up to the target.", true));
  return { operationLabel: "Two Sum", steps };
}

export const twoSumOperation: OperationDef<TwoSumInput, TwoSumState> = {
  id: "two-sum",
  label: "Two Sum",
  description: "Find the indices of two numbers in an array that add up to a target value, using a hash map to remember numbers seen so far — one pass, O(n).",
  run: runTwoSum,
  complexity: { time: { single: "O(n)" }, space: "O(n)" },
  sourceByLanguage: {
    cpp: {
      code: `vector<int> twoSum(vector<int>& nums, int target) {
    unordered_map<int,int> seen;
    for (int i = 0; i < (int)nums.size(); i++) {
        int complement = target - nums[i];
        if (seen.count(complement)) {
            return {seen[complement], i};
        }
        seen[nums[i]] = i;
    }
    return {};
}`,
      lineMap: { start: 1, check: 4, found: 6, record: 8 },
    },
    python: {
      code: `def two_sum(nums, target):
    seen = {}
    for i, n in enumerate(nums):
        complement = target - n
        if complement in seen:
            return [seen[complement], i]
        seen[n] = i
    return []`,
      lineMap: { start: 1, check: 4, found: 6, record: 7 },
    },
    java: {
      code: `int[] twoSum(int[] nums, int target) {
    Map<Integer,Integer> seen = new HashMap<>();
    for (int i = 0; i < nums.length; i++) {
        int complement = target - nums[i];
        if (seen.containsKey(complement)) {
            return new int[]{seen.get(complement), i};
        }
        seen.put(nums[i], i);
    }
    return new int[0];
}`,
      lineMap: { start: 1, check: 4, found: 6, record: 8 },
    },
    c: {
      code: `void twoSum(int nums[], int n, int target, int* outI, int* outJ) {
    for (int i = 0; i < n; i++) {
        for (int j = i + 1; j < n; j++) {
            if (nums[i] + nums[j] == target) {
                *outI = i; *outJ = j;
                return;
            }
        }
    }
    *outI = -1; *outJ = -1;
}`,
      lineMap: { start: 1, check: 4, found: 5, record: 3 },
    },
  },
};
