import type { ExecutionStep, ExecutionTrace, OperationDef } from "@/lib/engine/types";
import type { MajorityElementState, MajorityElementInput } from "./types";

function step(
  array: number[],
  tag: string,
  explanation: string,
  fields: Partial<Omit<MajorityElementState, "array">>,
  isFinal = false
): ExecutionStep<MajorityElementState> {
  return {
    state: {
      array: [...array],
      currentIndex: fields.currentIndex ?? null,
      candidate: fields.candidate ?? null,
      count: fields.count ?? 0,
      verified: fields.verified ?? false,
      actualCount: fields.actualCount ?? null,
      hasMajority: fields.hasMajority ?? null,
    },
    tag,
    explanation,
    isFinal,
  };
}

export function runMajorityElement(input: MajorityElementInput): ExecutionTrace<MajorityElementState> {
  const arr = input.array;
  const steps: ExecutionStep<MajorityElementState>[] = [];

  if (arr.length === 0) {
    steps.push(step(arr, "error", "Empty array has no majority element.", {}, true));
    return { operationLabel: "Majority Element", steps };
  }

  let candidate = arr[0];
  let count = 1;
  steps.push(step(arr, "start", `Assume arr[0] = ${candidate} is the majority candidate, with a vote count of 1.`, { currentIndex: 0, candidate, count }));

  for (let i = 1; i < arr.length; i++) {
    if (count === 0) {
      candidate = arr[i];
      count = 1;
      steps.push(step(arr, "new-candidate", `Count hit 0 — switch candidate to arr[${i}] = ${candidate}.`, { currentIndex: i, candidate, count }));
    } else if (arr[i] === candidate) {
      count++;
      steps.push(step(arr, "match", `arr[${i}] = ${arr[i]} matches the candidate — count up to ${count}.`, { currentIndex: i, candidate, count }));
    } else {
      count--;
      steps.push(step(arr, "mismatch", `arr[${i}] = ${arr[i]} doesn't match — count down to ${count}.`, { currentIndex: i, candidate, count }));
    }
  }

  const actualCount = arr.filter((v) => v === candidate).length;
  const hasMajority = actualCount > arr.length / 2;
  steps.push(
    step(arr, "verify", `Verifying: ${candidate} actually appears ${actualCount} times out of ${arr.length}.`, {
      candidate, count, verified: true, actualCount,
    })
  );

  steps.push(
    step(
      arr,
      "done",
      hasMajority
        ? `${candidate} appears more than n/2 times — it's the majority element.`
        : `${candidate} does NOT appear more than n/2 times — this array has no majority element.`,
      { candidate, count, verified: true, actualCount, hasMajority },
      true
    )
  );

  return { operationLabel: "Majority Element", steps };
}

export const majorityElementOperation: OperationDef<MajorityElementInput, MajorityElementState> = {
  id: "find",
  label: "Majority Element",
  description: "Boyer-Moore Voting: find the element appearing more than n/2 times (if one exists) in one pass, using only a candidate and a counter.",
  run: runMajorityElement,
  complexity: { time: { single: "O(n)" }, space: "O(1)" },
  sourceByLanguage: {
    cpp: {
      code: `int majorityElement(vector<int>& arr) {
    int candidate = arr[0];
    int count = 1;
    for (int i = 1; i < (int)arr.size(); i++) {
        if (count == 0) {
            candidate = arr[i];
            count = 1;
        } else if (arr[i] == candidate) {
            count++;
        } else {
            count--;
        }
    }
    return candidate;
}`,
      lineMap: { start: 2, "new-candidate": 6, match: 9, mismatch: 11, verify: 14, done: 14 },
    },
    python: {
      code: `def majority_element(arr):
    candidate = arr[0]
    count = 1
    for i in range(1, len(arr)):
        if count == 0:
            candidate = arr[i]
            count = 1
        elif arr[i] == candidate:
            count += 1
        else:
            count -= 1
    return candidate`,
      lineMap: { start: 2, "new-candidate": 6, match: 9, mismatch: 11, verify: 12, done: 12 },
    },
    java: {
      code: `int majorityElement(int[] arr) {
    int candidate = arr[0];
    int count = 1;
    for (int i = 1; i < arr.length; i++) {
        if (count == 0) {
            candidate = arr[i];
            count = 1;
        } else if (arr[i] == candidate) {
            count++;
        } else {
            count--;
        }
    }
    return candidate;
}`,
      lineMap: { start: 2, "new-candidate": 6, match: 9, mismatch: 11, verify: 14, done: 14 },
    },
    c: {
      code: `int majorityElement(int arr[], int n) {
    int candidate = arr[0];
    int count = 1;
    for (int i = 1; i < n; i++) {
        if (count == 0) {
            candidate = arr[i];
            count = 1;
        } else if (arr[i] == candidate) {
            count++;
        } else {
            count--;
        }
    }
    return candidate;
}`,
      lineMap: { start: 2, "new-candidate": 6, match: 9, mismatch: 11, verify: 14, done: 14 },
    },
  },
};
