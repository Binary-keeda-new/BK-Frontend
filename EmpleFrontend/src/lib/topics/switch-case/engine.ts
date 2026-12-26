import type { ExecutionStep, ExecutionTrace, OperationDef } from "@/lib/engine/types";
import type { SwitchCaseState, SwitchCaseInput } from "./types";

const DAY_NAMES: Record<number, string> = {
  1: "Monday",
  2: "Tuesday",
  3: "Wednesday",
  4: "Thursday",
  5: "Friday",
  6: "Saturday",
  7: "Sunday",
};

function step(
  value: number,
  checkedCases: number[],
  matchedCase: number | "default" | null,
  output: string | null,
  tag: string,
  explanation: string,
  isFinal = false
): ExecutionStep<SwitchCaseState> {
  return { state: { value, checkedCases: [...checkedCases], matchedCase, output }, tag, explanation, isFinal };
}

export function runEvaluate(input: SwitchCaseInput): ExecutionTrace<SwitchCaseState> {
  const { value } = input;
  const steps: ExecutionStep<SwitchCaseState>[] = [];
  const checked: number[] = [];

  steps.push(step(value, checked, null, null, "start", `Switching on value = ${value}.`));

  for (let c = 1; c <= 7; c++) {
    checked.push(c);
    if (value === c) {
      const output = DAY_NAMES[c];
      steps.push(
        step(value, checked, c, output, `case-${c}`, `case ${c}: value == ${c} is true — match! Output: "${output}". break stops the switch here.`, true)
      );
      return { operationLabel: "switch(value)", steps };
    }
    steps.push(step(value, checked, null, null, `case-${c}`, `case ${c}: value == ${c}? No match — fall through to the next case.`));
  }

  steps.push(
    step(value, checked, "default", "Invalid day", "default-case", `No case matched ${value} — the default case runs. Output: "Invalid day".`, true)
  );
  return { operationLabel: "switch(value)", steps };
}

export const switchCaseOperation: OperationDef<SwitchCaseInput, SwitchCaseState> = {
  id: "switch-day",
  label: "switch(value)",
  description: "A switch statement branches on a single value's exact equality against several discrete cases — cleaner than a long if/else-if chain when every branch tests the same variable.",
  run: runEvaluate,
  complexity: {
    time: { best: "O(1) — many compilers build a jump table for dense integer cases", worst: "O(k) — a sequential check per case, where k is the number of cases" },
    space: "O(1)",
    notes: ["Either framing is defensible — the language spec doesn't mandate a jump table, only permits one as an implementation detail."],
  },
  sourceByLanguage: {
    cpp: {
      code: `#include <iostream>
#include <string>
using namespace std;

string switchDay(int value);

int main() {
    int value = 3;
    cout << switchDay(value) << endl;
    return 0;
}

string switchDay(int value) {
    string result;
    switch (value) {
        case 1:
            result = "Monday";
            break; // break stops execution from falling through to case 2
        case 2:
            result = "Tuesday";
            break;
        case 3:
            result = "Wednesday";
            break;
        case 4:
            result = "Thursday";
            break;
        case 5:
            result = "Friday";
            break;
        case 6:
            result = "Saturday";
            break;
        case 7:
            result = "Sunday";
            break;
        default:
            result = "Invalid day";
    }
    return result;
}`,
      lineMap: {
        start: 7,
        "case-1": 16,
        "case-2": 19,
        "case-3": 22,
        "case-4": 25,
        "case-5": 28,
        "case-6": 31,
        "case-7": 34,
        "default-case": 37,
      },
    },
    python: {
      code: `def switch_day(value):
    if value == 1:
        return "Monday"
    elif value == 2:
        return "Tuesday"
    elif value == 3:
        return "Wednesday"
    elif value == 4:
        return "Thursday"
    elif value == 5:
        return "Friday"
    elif value == 6:
        return "Saturday"
    elif value == 7:
        return "Sunday"
    else:
        return "Invalid day"  # Python has no switch statement pre-3.10 — this if/elif chain (or a dict lookup) is the idiomatic equivalent`,
      lineMap: {
        start: 1,
        "case-1": 2,
        "case-2": 4,
        "case-3": 6,
        "case-4": 8,
        "case-5": 10,
        "case-6": 12,
        "case-7": 14,
        "default-case": 17,
      },
    },
    java: {
      code: `public class Main {
    public static void main(String[] args) {
        int value = 3;
        System.out.println(switchDay(value));
    }

    static String switchDay(int value) {
        String result;
        switch (value) {
            case 1:
                result = "Monday";
                break; // break stops execution from falling through to case 2
            case 2:
                result = "Tuesday";
                break;
            case 3:
                result = "Wednesday";
                break;
            case 4:
                result = "Thursday";
                break;
            case 5:
                result = "Friday";
                break;
            case 6:
                result = "Saturday";
                break;
            case 7:
                result = "Sunday";
                break;
            default:
                result = "Invalid day";
        }
        return result;
    }
}`,
      lineMap: {
        start: 2,
        "case-1": 10,
        "case-2": 13,
        "case-3": 16,
        "case-4": 19,
        "case-5": 22,
        "case-6": 25,
        "case-7": 28,
        "default-case": 31,
      },
    },
    c: {
      code: `#include <stdio.h>

const char* switchDay(int value);

int main() {
    int value = 3;
    printf("%s\\n", switchDay(value));
    return 0;
}

const char* switchDay(int value) {
    const char* result;
    switch (value) {
        case 1:
            result = "Monday";
            break; // break stops execution from falling through to case 2
        case 2:
            result = "Tuesday";
            break;
        case 3:
            result = "Wednesday";
            break;
        case 4:
            result = "Thursday";
            break;
        case 5:
            result = "Friday";
            break;
        case 6:
            result = "Saturday";
            break;
        case 7:
            result = "Sunday";
            break;
        default:
            result = "Invalid day";
    }
    return result;
}`,
      lineMap: {
        start: 5,
        "case-1": 14,
        "case-2": 17,
        "case-3": 20,
        "case-4": 23,
        "case-5": 26,
        "case-6": 29,
        "case-7": 32,
        "default-case": 35,
      },
    },
  },
};
