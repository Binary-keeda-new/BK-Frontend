import type { ExecutionStep, ExecutionTrace, OperationDef } from "@/lib/engine/types";
import type { EditDistanceState, EditDistanceInput } from "./types";

function cloneDp(dp: (number | null)[][]): (number | null)[][] {
  return dp.map((row) => [...row]);
}

function step(
  s1: string,
  s2: string,
  dp: (number | null)[][],
  activeCell: [number, number] | null,
  operation: EditDistanceState["operation"],
  tag: string,
  explanation: string,
  isFinal = false
): ExecutionStep<EditDistanceState> {
  return { state: { s1, s2, dp: cloneDp(dp), activeCell, operation }, tag, explanation, isFinal };
}

export function runEditDistance(input: EditDistanceInput): ExecutionTrace<EditDistanceState> {
  const { s1, s2 } = input;
  const m = s1.length;
  const n = s2.length;
  const steps: ExecutionStep<EditDistanceState>[] = [];

  const dp: (number | null)[][] = Array.from({ length: m + 1 }, () => new Array<number | null>(n + 1).fill(null));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  steps.push(
    step(s1, s2, dp, null, null, "base-case", "Base row/column: turning an empty string into a j-length string takes j inserts, and vice versa for deletes.")
  );

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const match = s1[i - 1] === s2[j - 1];
      steps.push(
        step(s1, s2, dp, [i, j], null, "compare", `Comparing s1[${i - 1}] = '${s1[i - 1]}' with s2[${j - 1}] = '${s2[j - 1]}'.`)
      );
      let op: EditDistanceState["operation"];
      if (match) {
        dp[i][j] = dp[i - 1][j - 1];
        op = "match";
      } else {
        const del = (dp[i - 1][j] as number) + 1;
        const ins = (dp[i][j - 1] as number) + 1;
        const rep = (dp[i - 1][j - 1] as number) + 1;
        const best = Math.min(del, ins, rep);
        dp[i][j] = best;
        op = best === del ? "delete" : best === ins ? "insert" : "replace";
      }
      steps.push(
        step(
          s1,
          s2,
          dp,
          [i, j],
          op,
          "fill",
          match
            ? `Characters match — no edit needed: dp[${i}][${j}] = dp[${i - 1}][${j - 1}] = ${dp[i][j]}.`
            : `Cheapest edit is ${op}: dp[${i}][${j}] = ${dp[i][j]}.`
        )
      );
    }
  }

  steps.push(step(s1, s2, dp, [m, n], null, "done", `Minimum edit distance = ${dp[m][n]}.`, true));
  return { operationLabel: "Compute Edit Distance", steps };
}

export const editDistanceOperation: OperationDef<EditDistanceInput, EditDistanceState> = {
  id: "compute",
  label: "Compute Edit Distance",
  description:
    "Fill a 2D table bottom-up: dp[i][j] is the fewest insert/delete/replace operations to turn the first i characters of s1 into the first j characters of s2.",
  run: runEditDistance,
  complexity: {
    time: { single: "O(m × n)" },
    space: "O(m × n) — reducible to O(min(m,n)) with a rolling-row optimization",
  },
  sourceByLanguage: {
    cpp: {
      code: `int editDistance(string s1, string s2) {
    int m = s1.size(), n = s2.size();
    vector<vector<int>> dp(m + 1, vector<int>(n + 1, 0));
    for (int i = 0; i <= m; i++) dp[i][0] = i;
    for (int j = 0; j <= n; j++) dp[0][j] = j;
    for (int i = 1; i <= m; i++) {
        for (int j = 1; j <= n; j++) {
            if (s1[i - 1] == s2[j - 1]) {
                dp[i][j] = dp[i - 1][j - 1];
            } else {
                dp[i][j] = 1 + min({dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]});
            }
        }
    }
    return dp[m][n];
}`,
      lineMap: { "base-case": 4, compare: 8, fill: 9, done: 15 },
    },
    python: {
      code: `def edit_distance(s1, s2):
    m, n = len(s1), len(s2)
    dp = [[0] * (n + 1) for _ in range(m + 1)]
    for i in range(m + 1):
        dp[i][0] = i
    for j in range(n + 1):
        dp[0][j] = j
    for i in range(1, m + 1):
        for j in range(1, n + 1):
            if s1[i - 1] == s2[j - 1]:
                dp[i][j] = dp[i - 1][j - 1]
            else:
                dp[i][j] = 1 + min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1])
    return dp[m][n]`,
      lineMap: { "base-case": 5, compare: 10, fill: 11, done: 14 },
    },
    java: {
      code: `int editDistance(String s1, String s2) {
    int m = s1.length(), n = s2.length();
    int[][] dp = new int[m + 1][n + 1];
    for (int i = 0; i <= m; i++) dp[i][0] = i;
    for (int j = 0; j <= n; j++) dp[0][j] = j;
    for (int i = 1; i <= m; i++) {
        for (int j = 1; j <= n; j++) {
            if (s1.charAt(i - 1) == s2.charAt(j - 1)) {
                dp[i][j] = dp[i - 1][j - 1];
            } else {
                dp[i][j] = 1 + Math.min(dp[i - 1][j], Math.min(dp[i][j - 1], dp[i - 1][j - 1]));
            }
        }
    }
    return dp[m][n];
}`,
      lineMap: { "base-case": 4, compare: 8, fill: 9, done: 15 },
    },
    c: {
      code: `int min3(int a, int b, int c) {
    int m = a < b ? a : b;
    return m < c ? m : c;
}

int editDistance(char* s1, char* s2, int m, int n) {
    int dp[m + 1][n + 1];
    for (int i = 0; i <= m; i++) dp[i][0] = i;
    for (int j = 0; j <= n; j++) dp[0][j] = j;
    for (int i = 1; i <= m; i++) {
        for (int j = 1; j <= n; j++) {
            if (s1[i - 1] == s2[j - 1]) {
                dp[i][j] = dp[i - 1][j - 1];
            } else {
                dp[i][j] = 1 + min3(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);
            }
        }
    }
    return dp[m][n];
}`,
      lineMap: { "base-case": 8, compare: 12, fill: 13, done: 19 },
    },
  },
};
