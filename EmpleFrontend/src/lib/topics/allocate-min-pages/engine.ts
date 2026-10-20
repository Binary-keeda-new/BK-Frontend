import type { ExecutionStep, ExecutionTrace, OperationDef } from "@/lib/engine/types";
import type { AllocatePagesState, AllocatePagesInput } from "./types";

function step(
  pages: number[],
  students: number,
  tag: string,
  explanation: string,
  opts: Partial<Pick<AllocatePagesState, "low" | "high" | "mid" | "feasible" | "answer">>,
  isFinal = false
): ExecutionStep<AllocatePagesState> {
  return {
    state: {
      pages: [...pages],
      students,
      low: opts.low ?? 0,
      high: opts.high ?? 0,
      mid: opts.mid ?? null,
      feasible: opts.feasible ?? null,
      answer: opts.answer ?? null,
    },
    tag,
    explanation,
    isFinal,
  };
}

function studentsNeeded(pages: number[], maxAllowed: number): number {
  let count = 1;
  let current = 0;
  for (const p of pages) {
    if (current + p > maxAllowed) {
      count++;
      current = p;
    } else {
      current += p;
    }
  }
  return count;
}

export function runAllocatePages(input: AllocatePagesInput): ExecutionTrace<AllocatePagesState> {
  const pages = [...input.pages];
  const { students } = input;
  const steps: ExecutionStep<AllocatePagesState>[] = [];

  if (pages.length === 0 || students <= 0) {
    steps.push(step(pages, students, "error", "Enter at least one book and at least one student.", {}, true));
    return { operationLabel: "Allocate Pages", steps };
  }
  if (students > pages.length) {
    steps.push(step(pages, students, "error", `There are more students (${students}) than books (${pages.length}) — allocation isn't possible with at least one book per student.`, {}, true));
    return { operationLabel: "Allocate Pages", steps };
  }

  let low = Math.max(...pages);
  let high = pages.reduce((a, b) => a + b, 0);
  steps.push(step(pages, students, "start", `Binary search over the ANSWER itself: the minimum possible max-pages-per-student is at least ${low} (the largest single book) and at most ${high} (all pages to one student).`, { low, high }));

  let answer = high;
  while (low <= high) {
    const mid = low + Math.floor((high - low) / 2);
    const needed = studentsNeeded(pages, mid);
    const feasible = needed <= students;
    steps.push(
      step(pages, students, "check-feasible", `Can we allocate with each student capped at ${mid} pages? Greedily walking the books needs ${needed} student${needed === 1 ? "" : "s"} — ${feasible ? "feasible" : "not feasible"} (we have ${students}).`, { low, high, mid, feasible })
    );
    if (feasible) {
      answer = mid;
      steps.push(step(pages, students, "shrink-high", `${mid} works — try for an even smaller cap. high = ${mid - 1}.`, { low, high: mid - 1, mid, feasible }));
      high = mid - 1;
    } else {
      steps.push(step(pages, students, "shrink-low", `${mid} is too tight — need a larger cap. low = ${mid + 1}.`, { low: mid + 1, high, mid, feasible }));
      low = mid + 1;
    }
  }

  steps.push(step(pages, students, "done", `Search converged. The minimum possible maximum is ${answer} pages.`, { low, high, answer }, true));
  return { operationLabel: "Allocate Pages", steps };
}

export const allocatePagesOperation: OperationDef<AllocatePagesInput, AllocatePagesState> = {
  id: "allocate",
  label: "Allocate Pages",
  description: "Split books among students (each student gets a contiguous block) to minimize the maximum pages any one student reads, using binary search on the answer.",
  run: runAllocatePages,
  complexity: { time: { single: "O(n × log(sum of pages))" }, space: "O(1)" },
  sourceByLanguage: {
    cpp: {
      code: `int studentsNeeded(vector<int>& pages, int maxAllowed) {
    int count = 1, current = 0;
    for (int p : pages) {
        if (current + p > maxAllowed) { count++; current = p; }
        else current += p;
    }
    return count;
}

int allocatePages(vector<int>& pages, int students) {
    int low = *max_element(pages.begin(), pages.end());
    int high = accumulate(pages.begin(), pages.end(), 0);
    int answer = high;
    while (low <= high) {
        int mid = low + (high - low) / 2;
        if (studentsNeeded(pages, mid) <= students) {
            answer = mid;
            high = mid - 1;
        } else {
            low = mid + 1;
        }
    }
    return answer;
}`,
      lineMap: { start: 10, "check-feasible": 16, "shrink-high": 18, "shrink-low": 20, done: 23 },
    },
    python: {
      code: `def students_needed(pages, max_allowed):
    count, current = 1, 0
    for p in pages:
        if current + p > max_allowed:
            count += 1
            current = p
        else:
            current += p
    return count

def allocate_pages(pages, students):
    low, high = max(pages), sum(pages)
    answer = high
    while low <= high:
        mid = low + (high - low) // 2
        if students_needed(pages, mid) <= students:
            answer = mid
            high = mid - 1
        else:
            low = mid + 1
    return answer`,
      lineMap: { start: 11, "check-feasible": 16, "shrink-high": 18, "shrink-low": 20, done: 21 },
    },
    java: {
      code: `int studentsNeeded(int[] pages, int maxAllowed) {
    int count = 1, current = 0;
    for (int p : pages) {
        if (current + p > maxAllowed) { count++; current = p; }
        else current += p;
    }
    return count;
}

int allocatePages(int[] pages, int students) {
    int low = Arrays.stream(pages).max().getAsInt();
    int high = Arrays.stream(pages).sum();
    int answer = high;
    while (low <= high) {
        int mid = low + (high - low) / 2;
        if (studentsNeeded(pages, mid) <= students) {
            answer = mid;
            high = mid - 1;
        } else {
            low = mid + 1;
        }
    }
    return answer;
}`,
      lineMap: { start: 10, "check-feasible": 16, "shrink-high": 18, "shrink-low": 20, done: 23 },
    },
    c: {
      code: `int studentsNeeded(int pages[], int n, int maxAllowed) {
    int count = 1, current = 0;
    for (int i = 0; i < n; i++) {
        if (current + pages[i] > maxAllowed) { count++; current = pages[i]; }
        else current += pages[i];
    }
    return count;
}

int allocatePages(int pages[], int n, int students) {
    int low = 0, high = 0;
    for (int i = 0; i < n; i++) { if (pages[i] > low) low = pages[i]; high += pages[i]; }
    int answer = high;
    while (low <= high) {
        int mid = low + (high - low) / 2;
        if (studentsNeeded(pages, n, mid) <= students) {
            answer = mid;
            high = mid - 1;
        } else {
            low = mid + 1;
        }
    }
    return answer;
}`,
      lineMap: { start: 10, "check-feasible": 16, "shrink-high": 18, "shrink-low": 20, done: 23 },
    },
  },
};
