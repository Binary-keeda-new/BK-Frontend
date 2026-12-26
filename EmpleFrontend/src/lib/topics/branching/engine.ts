import type { ExecutionStep, ExecutionTrace, OperationDef } from "@/lib/engine/types";
import type { BranchState, BranchInput, BranchKind } from "./types";

function step(
  value: number,
  checking: "positive" | "negative" | null,
  branchTaken: BranchKind | null,
  output: string | null,
  tag: string,
  explanation: string,
  isFinal = false
): ExecutionStep<BranchState> {
  return { state: { value, checking, branchTaken, output }, tag, explanation, isFinal };
}

export function runClassify(input: BranchInput): ExecutionTrace<BranchState> {
  const { value } = input;
  const steps: ExecutionStep<BranchState>[] = [];

  steps.push(step(value, null, null, null, "start", `Testing value = ${value} against each condition, top to bottom.`));
  steps.push(step(value, "positive", null, null, "check-positive", `Check: is ${value} > 0?`));

  if (value > 0) {
    steps.push(step(value, null, "positive", "positive", "take-positive", `${value} > 0 is true — take the "positive" branch and stop checking. Output: "positive".`, true));
    return { operationLabel: "classify(value)", steps };
  }

  steps.push(step(value, "negative", null, null, "check-negative", `${value} > 0 is false. Check: is ${value} < 0?`));

  if (value < 0) {
    steps.push(step(value, null, "negative", "negative", "take-negative", `${value} < 0 is true — take the "negative" branch. Output: "negative".`, true));
    return { operationLabel: "classify(value)", steps };
  }

  steps.push(step(value, null, "zero", "zero", "take-zero", `Neither condition was true, so the final else runs. Output: "zero".`, true));
  return { operationLabel: "classify(value)", steps };
}

export const branchingOperation: OperationDef<BranchInput, BranchState> = {
  id: "classify",
  label: "classify(value)",
  description: "An if / else if / else chain tests conditions top to bottom and runs the first branch whose condition is true — or the final else if none are.",
  run: runClassify,
  complexity: { time: { single: "O(1) — a fixed number of comparisons" }, space: "O(1)" },
  sourceByLanguage: {
    cpp: {
      code: `#include <iostream>
#include <string>
using namespace std;

string classify(int value);

int main() {
    int value = 7;
    cout << classify(value) << endl;
    return 0;
}

string classify(int value) {
    if (value > 0) {
        return "positive";
    } else if (value < 0) {
        return "negative";
    } else {
        return "zero";
    }
}`,
      lineMap: { start: 7, "check-positive": 14, "take-positive": 15, "check-negative": 16, "take-negative": 17, "take-zero": 19 },
    },
    python: {
      code: `def classify(value):
    if value > 0:
        return "positive"
    elif value < 0:
        return "negative"
    else:
        return "zero"`,
      lineMap: { start: 1, "check-positive": 2, "take-positive": 3, "check-negative": 4, "take-negative": 5, "take-zero": 7 },
    },
    java: {
      code: `public class Main {
    public static void main(String[] args) {
        int value = 7;
        System.out.println(classify(value));
    }

    static String classify(int value) {
        if (value > 0) {
            return "positive";
        } else if (value < 0) {
            return "negative";
        } else {
            return "zero";
        }
    }
}`,
      lineMap: { start: 2, "check-positive": 8, "take-positive": 9, "check-negative": 10, "take-negative": 11, "take-zero": 13 },
    },
    c: {
      code: `#include <stdio.h>

const char* classify(int value);

int main() {
    int value = 7;
    printf("%s\\n", classify(value));
    return 0;
}

const char* classify(int value) {
    if (value > 0) {
        return "positive";
    } else if (value < 0) {
        return "negative";
    } else {
        return "zero";
    }
}`,
      lineMap: { start: 5, "check-positive": 12, "take-positive": 13, "check-negative": 14, "take-negative": 15, "take-zero": 17 },
    },
  },
};
