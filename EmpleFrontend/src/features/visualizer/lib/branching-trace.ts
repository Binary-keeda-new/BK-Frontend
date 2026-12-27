import type { Language } from "@/features/visualizer/lib/topics";
import type { PipelineStage } from "@/features/visualizer/lib/content-types";
import { PROGRAM_END, WRITE_SOURCE, ENTER_MAIN } from "@/features/visualizer/lib/trace-helpers";

const LINES: Record<Language, { enterMain: number; declare: number; ifCheck: number; positive: number; elifCheck: number; negative: number; elseLine: number; zero: number; end: number }> = {
  c: { enterMain: 2, declare: 3, ifCheck: 4, positive: 5, elifCheck: 6, negative: 7, elseLine: 8, zero: 9, end: 12 },
  cpp: { enterMain: 3, declare: 4, ifCheck: 5, positive: 6, elifCheck: 7, negative: 8, elseLine: 9, zero: 10, end: 13 },
  java: { enterMain: 2, declare: 3, ifCheck: 4, positive: 5, elifCheck: 6, negative: 7, elseLine: 8, zero: 9, end: 12 },
  python: { enterMain: 1, declare: 1, ifCheck: 2, positive: 3, elifCheck: 4, negative: 5, elseLine: 6, zero: 7, end: 7 },
};

function st(stageLabel: string, detail: string, line: number, output?: string): PipelineStage {
  return { stageLabel, detail, line, output };
}

function branchingCodeFor(lang: Language, num: number): string {
  if (lang === "c") {
    return `#include <stdio.h>
int main() {
    int num = ${num};
    if (num > 0) {
        printf("Positive\\n");
    } else if (num < 0) {
        printf("Negative\\n");
    } else {
        printf("Zero\\n");
    }
    return 0;
}`;
  }
  if (lang === "cpp") {
    return `#include <iostream>
using namespace std;
int main() {
    int num = ${num};
    if (num > 0) {
        cout << "Positive" << endl;
    } else if (num < 0) {
        cout << "Negative" << endl;
    } else {
        cout << "Zero" << endl;
    }
    return 0;
}`;
  }
  if (lang === "java") {
    return `public class Main {
    public static void main(String[] args) {
        int num = ${num};
        if (num > 0) {
            System.out.println("Positive");
        } else if (num < 0) {
            System.out.println("Negative");
        } else {
            System.out.println("Zero");
        }
    }
}`;
  }
  return `num = ${num}
if num > 0:
    print("Positive")
elif num < 0:
    print("Negative")
else:
    print("Zero")`;
}

export function branchingCodeAll(num: number): Record<Language, string> {
  return { c: branchingCodeFor("c", num), cpp: branchingCodeFor("cpp", num), java: branchingCodeFor("java", num), python: branchingCodeFor("python", num) };
}

export const branchingCode = branchingCodeAll(5);

export function buildBranchingTrace(lang: Language, rawNum = 5): PipelineStage[] {
  const L = LINES[lang];
  const num = Math.round(rawNum);
  const stages: PipelineStage[] = [st("Write Source Code", WRITE_SOURCE[lang], 1)];
  if (lang !== "python") {
    stages.push(st("Enter main()", ENTER_MAIN[lang], L.enterMain));
  }

  stages.push(st("Declare num", `num is declared and initialized to ${num}.`, L.declare));

  if (num > 0) {
    stages.push(st("Evaluate Condition", `The if condition num > 0 is checked. Since num is ${num}, it evaluates to true.`, L.ifCheck));
    stages.push(st("Execute Branch", `Because the condition was true, the if branch's body runs and prints "Positive".`, L.positive, "Positive"));
  } else if (num < 0) {
    stages.push(st("Evaluate Condition", `The if condition num > 0 is checked. Since num is ${num}, it evaluates to false.`, L.ifCheck));
    stages.push(st("Evaluate else-if Condition", `The else-if condition num < 0 is checked. Since num is ${num}, it evaluates to true.`, L.elifCheck));
    stages.push(st("Execute Branch", `Because the else-if condition was true, that branch's body runs and prints "Negative".`, L.negative, "Negative"));
  } else {
    stages.push(st("Evaluate Condition", `The if condition num > 0 is checked. Since num is 0, it evaluates to false.`, L.ifCheck));
    stages.push(st("Evaluate else-if Condition", `The else-if condition num < 0 is checked. Since num is 0, it also evaluates to false.`, L.elifCheck));
    stages.push(st("Fall Through to else", `Neither earlier condition was true, so control falls to the final else branch.`, L.elseLine));
    stages.push(st("Execute Branch", `The else branch's body runs and prints "Zero".`, L.zero, "Zero"));
  }

  const output = num > 0 ? "Positive" : num < 0 ? "Negative" : "Zero";
  stages.push(st("Branch Complete", "Only one branch of an if / else if / else chain ever runs. The other bodies are skipped entirely.", num > 0 ? L.positive : num < 0 ? L.negative : L.zero, output));

  if (PROGRAM_END[lang]) {
    stages.push(st("End of Program", PROGRAM_END[lang]!, L.end, output));
  }

  return stages;
}
