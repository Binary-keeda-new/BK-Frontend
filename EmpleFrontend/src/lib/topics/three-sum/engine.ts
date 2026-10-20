import type { ExecutionStep, ExecutionTrace, OperationDef } from "@/lib/engine/types";
import type { ThreeSumState, ThreeSumInput } from "./types";

function step(
  sorted: number[],
  i: number | null,
  left: number | null,
  right: number | null,
  triplets: [number, number, number][],
  tag: string,
  explanation: string,
  isFinal = false
): ExecutionStep<ThreeSumState> {
  return { state: { sorted: [...sorted], i, left, right, triplets: triplets.map((t) => [...t] as [number, number, number]) }, tag, explanation, isFinal };
}

export function runThreeSum(input: ThreeSumInput): ExecutionTrace<ThreeSumState> {
  const arr = [...input.array].sort((a, b) => a - b);
  const n = arr.length;
  const steps: ExecutionStep<ThreeSumState>[] = [];
  const triplets: [number, number, number][] = [];

  steps.push(step(arr, null, null, null, triplets, "start", `Sorted: [${arr.join(", ")}]. For each index i, two-pointer scan the rest for a pair that makes the triplet sum zero.`));

  for (let i = 0; i < n - 2; i++) {
    if (i > 0 && arr[i] === arr[i - 1]) {
      steps.push(step(arr, i, null, null, triplets, "skip-dup-i", `Skip index ${i} (${arr[i]}) — same value as the previous i, would repeat a triplet.`));
      continue;
    }
    let left = i + 1;
    let right = n - 1;
    steps.push(step(arr, i, left, right, triplets, "fix-i", `Fix i = ${i} (${arr[i]}). Scan left=${left}, right=${right} for a pair summing to ${-arr[i]}.`));

    while (left < right) {
      const sum = arr[i] + arr[left] + arr[right];
      steps.push(step(arr, i, left, right, triplets, "compare", `${arr[i]} + ${arr[left]} + ${arr[right]} = ${sum}.`));
      if (sum === 0) {
        triplets.push([arr[i], arr[left], arr[right]]);
        steps.push(step(arr, i, left, right, triplets, "found", `Found triplet (${arr[i]}, ${arr[left]}, ${arr[right]}).`));
        left++;
        right--;
        while (left < right && arr[left] === arr[left - 1]) {
          steps.push(step(arr, i, left, right, triplets, "skip-dup-left", `Skip duplicate left value ${arr[left]}.`));
          left++;
        }
        while (left < right && arr[right] === arr[right + 1]) {
          steps.push(step(arr, i, left, right, triplets, "skip-dup-right", `Skip duplicate right value ${arr[right]}.`));
          right--;
        }
      } else if (sum < 0) {
        left++;
        steps.push(step(arr, i, left, right, triplets, "move-left", `Sum too small — move left pointer in to increase it.`));
      } else {
        right--;
        steps.push(step(arr, i, left, right, triplets, "move-right", `Sum too large — move right pointer in to decrease it.`));
      }
    }
  }

  steps.push(step(arr, null, null, null, triplets, "done", triplets.length > 0 ? `Found ${triplets.length} triplet(s) summing to zero.` : "No triplets sum to zero.", true));
  return { operationLabel: "3Sum", steps };
}

export const threeSumOperation: OperationDef<ThreeSumInput, ThreeSumState> = {
  id: "three-sum",
  label: "3Sum",
  description: "Find every unique triplet in the array that sums to zero, using a sort followed by a two-pointer scan for each fixed first element — O(n²) instead of the O(n³) brute force.",
  run: runThreeSum,
  complexity: { time: { single: "O(n²)" }, space: "O(1) extra, besides the sort and output" },
  sourceByLanguage: {
    cpp: {
      code: `vector<vector<int>> threeSum(vector<int> arr) {
    sort(arr.begin(), arr.end());
    vector<vector<int>> result;
    int n = arr.size();
    for (int i = 0; i < n - 2; i++) {
        if (i > 0 && arr[i] == arr[i - 1]) continue;
        int left = i + 1, right = n - 1;
        while (left < right) {
            int sum = arr[i] + arr[left] + arr[right];
            if (sum == 0) {
                result.push_back({arr[i], arr[left], arr[right]});
                left++; right--;
                while (left < right && arr[left] == arr[left - 1]) left++;
                while (left < right && arr[right] == arr[right + 1]) right--;
            } else if (sum < 0) {
                left++;
            } else {
                right--;
            }
        }
    }
    return result;
}`,
      lineMap: { start: 2, "skip-dup-i": 6, "fix-i": 7, compare: 10, found: 11, "skip-dup-left": 13, "skip-dup-right": 14, "move-left": 16, "move-right": 18, done: 22 },
    },
    python: {
      code: `def three_sum(arr):
    arr = sorted(arr)
    n = len(arr)
    result = []
    for i in range(n - 2):
        if i > 0 and arr[i] == arr[i - 1]:
            continue
        left, right = i + 1, n - 1
        while left < right:
            total = arr[i] + arr[left] + arr[right]
            if total == 0:
                result.append([arr[i], arr[left], arr[right]])
                left += 1
                right -= 1
                while left < right and arr[left] == arr[left - 1]:
                    left += 1
                while left < right and arr[right] == arr[right + 1]:
                    right -= 1
            elif total < 0:
                left += 1
            else:
                right -= 1
    return result`,
      lineMap: { start: 2, "skip-dup-i": 7, "fix-i": 8, compare: 11, found: 12, "skip-dup-left": 15, "skip-dup-right": 17, "move-left": 20, "move-right": 22, done: 23 },
    },
    java: {
      code: `List<List<Integer>> threeSum(int[] arr) {
    Arrays.sort(arr);
    List<List<Integer>> result = new ArrayList<>();
    int n = arr.length;
    for (int i = 0; i < n - 2; i++) {
        if (i > 0 && arr[i] == arr[i - 1]) continue;
        int left = i + 1, right = n - 1;
        while (left < right) {
            int sum = arr[i] + arr[left] + arr[right];
            if (sum == 0) {
                result.add(Arrays.asList(arr[i], arr[left], arr[right]));
                left++; right--;
                while (left < right && arr[left] == arr[left - 1]) left++;
                while (left < right && arr[right] == arr[right + 1]) right--;
            } else if (sum < 0) {
                left++;
            } else {
                right--;
            }
        }
    }
    return result;
}`,
      lineMap: { start: 2, "skip-dup-i": 6, "fix-i": 7, compare: 10, found: 11, "skip-dup-left": 13, "skip-dup-right": 14, "move-left": 16, "move-right": 18, done: 22 },
    },
    c: {
      code: `int cmp(const void* a, const void* b) { return *(int*)a - *(int*)b; }

int threeSum(int arr[], int n, int result[][3]) {
    qsort(arr, n, sizeof(int), cmp);
    int count = 0;
    for (int i = 0; i < n - 2; i++) {
        if (i > 0 && arr[i] == arr[i - 1]) continue;
        int left = i + 1, right = n - 1;
        while (left < right) {
            int sum = arr[i] + arr[left] + arr[right];
            if (sum == 0) {
                result[count][0] = arr[i]; result[count][1] = arr[left]; result[count][2] = arr[right];
                count++;
                left++; right--;
                while (left < right && arr[left] == arr[left - 1]) left++;
                while (left < right && arr[right] == arr[right + 1]) right--;
            } else if (sum < 0) {
                left++;
            } else {
                right--;
            }
        }
    }
    return count;
}`,
      lineMap: { start: 4, "skip-dup-i": 7, "fix-i": 8, compare: 11, found: 12, "skip-dup-left": 15, "skip-dup-right": 16, "move-left": 18, "move-right": 20, done: 24 },
    },
  },
};
