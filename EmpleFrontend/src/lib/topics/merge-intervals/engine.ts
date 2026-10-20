import type { ExecutionStep, ExecutionTrace, OperationDef } from "@/lib/engine/types";
import type { MergeIntervalsState, MergeIntervalsInput, Interval } from "./types";

function step(sorted: Interval[], merged: Interval[], currentIndex: number | null, tag: string, explanation: string, isFinal = false): ExecutionStep<MergeIntervalsState> {
  return { state: { sorted: sorted.map((x) => [...x] as Interval), merged: merged.map((x) => [...x] as Interval), currentIndex }, tag, explanation, isFinal };
}

export function runMergeIntervals(input: MergeIntervalsInput): ExecutionTrace<MergeIntervalsState> {
  const steps: ExecutionStep<MergeIntervalsState>[] = [];

  if (input.intervals.length === 0) {
    steps.push(step([], [], null, "error", "No intervals given.", true));
    return { operationLabel: "Merge Intervals", steps };
  }

  const sorted = [...input.intervals].sort((a, b) => a[0] - b[0]);
  steps.push(step(sorted, [], null, "start", `Sorted by start: [${sorted.map((i) => `(${i[0]},${i[1]})`).join(", ")}].`));

  const merged: Interval[] = [];
  for (let i = 0; i < sorted.length; i++) {
    const [s, e] = sorted[i];
    steps.push(step(sorted, merged, i, "consider", `Considering (${s}, ${e}).`));
    if (merged.length === 0 || merged[merged.length - 1][1] < s) {
      merged.push([s, e]);
      steps.push(step(sorted, merged, i, "new-interval", `(${s}, ${e}) does not overlap the last merged interval — start a new one.`));
    } else {
      const prev = merged[merged.length - 1];
      const newEnd = Math.max(prev[1], e);
      steps.push(step(sorted, merged, i, "merge", `(${s}, ${e}) overlaps (${prev[0]}, ${prev[1]}) — extend the end to ${newEnd}.`));
      prev[1] = newEnd;
    }
  }

  steps.push(step(sorted, merged, null, "done", `Merged result: [${merged.map((i) => `(${i[0]},${i[1]})`).join(", ")}].`, true));
  return { operationLabel: "Merge Intervals", steps };
}

export const mergeIntervalsOperation: OperationDef<MergeIntervalsInput, MergeIntervalsState> = {
  id: "merge-intervals",
  label: "Merge Overlapping Intervals",
  description: "Sort intervals by start, then merge any that overlap or touch into a minimal set of non-overlapping intervals.",
  run: runMergeIntervals,
  complexity: { time: { single: "O(n log n) — dominated by the sort" }, space: "O(n)" },
  sourceByLanguage: {
    cpp: {
      code: `vector<pair<int,int>> mergeIntervals(vector<pair<int,int>> intervals) {
    sort(intervals.begin(), intervals.end());
    vector<pair<int,int>> merged;
    for (auto& iv : intervals) {
        if (merged.empty() || merged.back().second < iv.first) {
            merged.push_back(iv);
        } else {
            merged.back().second = max(merged.back().second, iv.second);
        }
    }
    return merged;
}`,
      lineMap: { start: 2, consider: 4, "new-interval": 6, merge: 8, done: 11 },
    },
    python: {
      code: `def merge_intervals(intervals):
    intervals = sorted(intervals)
    merged = []
    for s, e in intervals:
        if not merged or merged[-1][1] < s:
            merged.append([s, e])
        else:
            merged[-1][1] = max(merged[-1][1], e)
    return merged`,
      lineMap: { start: 2, consider: 4, "new-interval": 6, merge: 8, done: 9 },
    },
    java: {
      code: `List<int[]> mergeIntervals(int[][] intervals) {
    Arrays.sort(intervals, (a, b) -> a[0] - b[0]);
    List<int[]> merged = new ArrayList<>();
    for (int[] iv : intervals) {
        if (merged.isEmpty() || merged.get(merged.size() - 1)[1] < iv[0]) {
            merged.add(iv);
        } else {
            int[] last = merged.get(merged.size() - 1);
            last[1] = Math.max(last[1], iv[1]);
        }
    }
    return merged;
}`,
      lineMap: { start: 2, consider: 4, "new-interval": 6, merge: 9, done: 12 },
    },
    c: {
      code: `int mergeIntervals(int intervals[][2], int n, int result[][2]) {
    qsort(intervals, n, sizeof(intervals[0]), cmpByStart);
    int count = 0;
    for (int i = 0; i < n; i++) {
        if (count == 0 || result[count - 1][1] < intervals[i][0]) {
            result[count][0] = intervals[i][0];
            result[count][1] = intervals[i][1];
            count++;
        } else if (intervals[i][1] > result[count - 1][1]) {
            result[count - 1][1] = intervals[i][1];
        }
    }
    return count;
}`,
      lineMap: { start: 2, consider: 4, "new-interval": 6, merge: 10, done: 14 },
    },
  },
};
