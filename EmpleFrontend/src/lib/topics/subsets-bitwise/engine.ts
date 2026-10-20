import type { ExecutionStep, ExecutionTrace, OperationDef } from "@/lib/engine/types";
import type { SubsetsBitwiseState, SubsetsBitwiseInput } from "./types";

function step(
  array: number[],
  mask: number | null,
  selectedIndices: number[],
  subsets: number[][],
  tag: string,
  explanation: string,
  isFinal = false
): ExecutionStep<SubsetsBitwiseState> {
  return { state: { array: [...array], mask, selectedIndices, subsets: subsets.map((s) => [...s]) }, tag, explanation, isFinal };
}

export function runSubsetsBitwise(input: SubsetsBitwiseInput): ExecutionTrace<SubsetsBitwiseState> {
  const { array } = input;
  const steps: ExecutionStep<SubsetsBitwiseState>[] = [];

  if (array.length === 0 || array.length > 5) {
    steps.push(step(array, null, [], [], "error", "Use 1 to 5 elements so all 2^n subsets stay readable.", true));
    return { operationLabel: "Generate Subsets", steps };
  }

  const n = array.length;
  const total = 1 << n;
  steps.push(step(array, null, [], [], "start", `Generating all ${total} subsets of [${array.join(", ")}] using bitmasks 0 to ${total - 1}.`));

  const subsets: number[][] = [];
  for (let mask = 0; mask < total; mask++) {
    const selected: number[] = [];
    const indices: number[] = [];
    for (let i = 0; i < n; i++) {
      if ((mask >> i) & 1) {
        selected.push(array[i]);
        indices.push(i);
      }
    }
    subsets.push(selected);
    steps.push(
      step(array, mask, indices, subsets, "mask-step", `Mask ${mask} (binary ${mask.toString(2).padStart(n, "0")}) selects [${selected.join(", ") || "empty set"}].`)
    );
  }

  steps.push(step(array, null, [], subsets, "done", `All ${total} subsets generated.`, true));
  return { operationLabel: "Generate Subsets", steps };
}

export const subsetsBitwiseOperation: OperationDef<SubsetsBitwiseInput, SubsetsBitwiseState> = {
  id: "generate",
  label: "Generate",
  description: "Generate every subset of an array by iterating bitmasks — bit i of the mask decides whether element i is included.",
  run: runSubsetsBitwise,
  complexity: { time: { single: "O(2^n × n)" }, space: "O(2^n × n) to store every subset" },
  sourceByLanguage: {
    cpp: {
      code: `vector<vector<int>> generateSubsets(vector<int>& arr) {
    int n = arr.size();
    vector<vector<int>> subsets;
    for (int mask = 0; mask < (1 << n); mask++) {
        vector<int> subset;
        for (int i = 0; i < n; i++) {
            if ((mask >> i) & 1) {
                subset.push_back(arr[i]);
            }
        }
        subsets.push_back(subset);
    }
    return subsets;
}`,
      lineMap: { start: 3, "mask-step": 8, done: 13 },
    },
    python: {
      code: `def generate_subsets(arr):
    n = len(arr)
    subsets = []
    for mask in range(1 << n):
        subset = []
        for i in range(n):
            if (mask >> i) & 1:
                subset.append(arr[i])
        subsets.append(subset)
    return subsets`,
      lineMap: { start: 3, "mask-step": 8, done: 10 },
    },
    java: {
      code: `List<List<Integer>> generateSubsets(int[] arr) {
    int n = arr.length;
    List<List<Integer>> subsets = new ArrayList<>();
    for (int mask = 0; mask < (1 << n); mask++) {
        List<Integer> subset = new ArrayList<>();
        for (int i = 0; i < n; i++) {
            if (((mask >> i) & 1) == 1) {
                subset.add(arr[i]);
            }
        }
        subsets.add(subset);
    }
    return subsets;
}`,
      lineMap: { start: 3, "mask-step": 8, done: 13 },
    },
    c: {
      code: `void generateSubsets(int arr[], int n) {
    int total = 1 << n;
    for (int mask = 0; mask < total; mask++) {
        printf("{ ");
        for (int i = 0; i < n; i++) {
            if ((mask >> i) & 1) {
                printf("%d ", arr[i]);
            }
        }
        printf("}\\n");
    }
}`,
      lineMap: { start: 2, "mask-step": 6, done: 11 },
    },
  },
};
