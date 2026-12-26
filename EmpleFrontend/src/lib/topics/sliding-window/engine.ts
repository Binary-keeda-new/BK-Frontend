import type { ExecutionStep, ExecutionTrace, OperationDef } from "@/lib/engine/types";
import type { SlidingWindowState, SlidingWindowInput } from "./types";

function step(
  array: number[],
  windowStart: number,
  windowEnd: number,
  windowSum: number,
  sums: number[],
  tag: string,
  explanation: string,
  removedIndex: number | null = null,
  addedIndex: number | null = null,
  isFinal = false
): ExecutionStep<SlidingWindowState> {
  return {
    state: { array: [...array], windowStart, windowEnd, windowSum, sums: [...sums], removedIndex, addedIndex },
    tag,
    explanation,
    isFinal,
  };
}

export function runSlidingWindow(input: SlidingWindowInput): ExecutionTrace<SlidingWindowState> {
  const { array, k } = input;
  const n = array.length;
  const steps: ExecutionStep<SlidingWindowState>[] = [];

  if (k <= 0 || k > n) {
    steps.push(step(array, 0, -1, 0, [], "error", `Window size must be between 1 and ${n} (the array length). Got ${k}.`, null, null, true));
    return { operationLabel: "Sliding Window", steps };
  }

  let sum = 0;
  for (let i = 0; i < k; i++) sum += array[i];
  const sums = [sum];
  steps.push(step(array, 0, k - 1, sum, sums, "start", `Window size k=${k}. First window covers indices [0, ${k - 1}], sum = ${sum}.`));

  for (let start = 1; start + k - 1 < n; start++) {
    const end = start + k - 1;
    const outgoing = array[start - 1];
    const incoming = array[end];
    sum = sum - outgoing + incoming;
    sums.push(sum);
    steps.push(
      step(
        array,
        start,
        end,
        sum,
        sums,
        "slide",
        `Slide right: remove ${outgoing} (index ${start - 1}), add ${incoming} (index ${end}). New sum = ${sum}.`,
        start - 1,
        end
      )
    );
  }

  steps.push(step(array, n - k, n - 1, sums[sums.length - 1], sums, "done", `All windows computed: [${sums.join(", ")}].`, null, null, true));
  return { operationLabel: "Sliding Window", steps };
}

export const slidingWindowOperation: OperationDef<SlidingWindowInput, SlidingWindowState> = {
  id: "sliding-window",
  label: "Window Sums",
  description:
    "Slide a fixed-size window across the array, computing each window's sum in O(1) by removing the outgoing element and adding the incoming one — instead of re-summing the whole window.",
  run: runSlidingWindow,
  complexity: {
    time: { single: "O(n) total — each element enters and leaves the window exactly once" },
    space: "O(n) to store all window sums, O(1) if you only need the best one",
    notes: ["Re-summing every window from scratch would cost O(n·k) instead."],
  },
  sourceByLanguage: {
    cpp: {
      code: `#include <iostream>
#include <vector>
using namespace std;

vector<int> windowSums(vector<int>& arr, int k);

int main() {
    vector<int> arr = {2, 4, 1, 5, 3, 6, 8};
    int k = 3;
    vector<int> sums = windowSums(arr, k);
    for (int s : sums) cout << s << " ";
    cout << endl;
    return 0;
}

vector<int> windowSums(vector<int>& arr, int k) {
    int n = arr.size();
    vector<int> sums;
    int sum = 0;
    for (int i = 0; i < k; i++) sum += arr[i];
    sums.push_back(sum);
    for (int start = 1; start + k - 1 < n; start++) {
        sum = sum - arr[start - 1] + arr[start + k - 1];
        sums.push_back(sum);
    }
    return sums;
}`,
      lineMap: { start: 7, slide: 24, done: 26 },
    },
    python: {
      code: `def window_sums(arr, k):
    n = len(arr)
    window_sum = sum(arr[:k])
    sums = [window_sum]
    for start in range(1, n - k + 1):
        window_sum = window_sum - arr[start - 1] + arr[start + k - 1]
        sums.append(window_sum)
    return sums`,
      lineMap: { start: 4, slide: 7, done: 8 },
    },
    java: {
      code: `public class Main {
    public static void main(String[] args) {
        int[] arr = {2, 4, 1, 5, 3, 6, 8};
        int k = 3;
        int[] sums = windowSums(arr, k);
        for (int s : sums) System.out.print(s + " ");
        System.out.println();
    }

    static int[] windowSums(int[] arr, int k) {
        int n = arr.length;
        int[] sums = new int[n - k + 1];
        int sum = 0;
        for (int i = 0; i < k; i++) sum += arr[i];
        sums[0] = sum;
        for (int start = 1; start + k - 1 < n; start++) {
            sum = sum - arr[start - 1] + arr[start + k - 1];
            sums[start] = sum;
        }
        return sums;
    }
}`,
      lineMap: { start: 2, slide: 18, done: 20 },
    },
    c: {
      code: `#include <stdio.h>

void windowSums(int arr[], int n, int k, int* sums);

int main() {
    int arr[] = {2, 4, 1, 5, 3, 6, 8};
    int n = 7;
    int k = 3;
    int sums[5];
    windowSums(arr, n, k, sums);
    for (int i = 0; i < n - k + 1; i++) printf("%d ", sums[i]);
    printf("\\n");
    return 0;
}

void windowSums(int arr[], int n, int k, int* sums) {
    int sum = 0;
    for (int i = 0; i < k; i++) sum += arr[i];
    sums[0] = sum;
    for (int start = 1; start + k - 1 < n; start++) {
        sum = sum - arr[start - 1] + arr[start + k - 1];
        sums[start] = sum;
    }
}`,
      lineMap: { start: 5, slide: 22, done: 24 },
    },
  },
};
