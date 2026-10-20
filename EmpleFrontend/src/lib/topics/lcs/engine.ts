import type { ExecutionStep, ExecutionTrace, OperationDef } from "@/lib/engine/types";
import type { LCSState, LCSInput } from "./types";

function cloneDp(dp: (number | null)[][]): (number | null)[][] {
  return dp.map((row) => [...row]);
}

function step(
  s1: string,
  s2: string,
  dp: (number | null)[][],
  activeCell: [number, number] | null,
  matched: boolean | null,
  tag: string,
  explanation: string,
  isFinal = false
): ExecutionStep<LCSState> {
  return { state: { s1, s2, dp: cloneDp(dp), activeCell, matched }, tag, explanation, isFinal };
}

export function runLCS(input: LCSInput): ExecutionTrace<LCSState> {
  const { s1, s2 } = input;
  const m = s1.length;
  const n = s2.length;
  const steps: ExecutionStep<LCSState>[] = [];

  const dp: (number | null)[][] = Array.from({ length: m + 1 }, () => new Array<number | null>(n + 1).fill(null));
  for (let i = 0; i <= m; i++) dp[i][0] = 0;
  for (let j = 0; j <= n; j++) dp[0][j] = 0;
  steps.push(step(s1, s2, dp, null, null, "base-case", "Base row and column: an empty string shares 0 characters with anything."));

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const match = s1[i - 1] === s2[j - 1];
      steps.push(
        step(s1, s2, dp, [i, j], match, "compare", `Comparing s1[${i - 1}] = '${s1[i - 1]}' with s2[${j - 1}] = '${s2[j - 1]}'.`)
      );
      if (match) {
        dp[i][j] = (dp[i - 1][j - 1] as number) + 1;
      } else {
        dp[i][j] = Math.max(dp[i - 1][j] as number, dp[i][j - 1] as number);
      }
      steps.push(
        step(
          s1,
          s2,
          dp,
          [i, j],
          match,
          "fill",
          match
            ? `Characters match: dp[${i}][${j}] = dp[${i - 1}][${j - 1}] + 1 = ${dp[i][j]}.`
            : `No match: dp[${i}][${j}] = max(dp[${i - 1}][${j}], dp[${i}][${j - 1}]) = ${dp[i][j]}.`
        )
      );
    }
  }

  steps.push(step(s1, s2, dp, [m, n], null, "done", `Longest common subsequence length = ${dp[m][n]}.`, true));
  return { operationLabel: "Compute LCS", steps };
}

export const lcsOperation: OperationDef<LCSInput, LCSState> = {
  id: "compute",
  label: "Compute LCS",
  description:
    "Fill a 2D table bottom-up: dp[i][j] is the LCS length of the first i characters of s1 and the first j characters of s2.",
  run: runLCS,
  complexity: {
    time: { single: "O(m × n)" },
    space: "O(m × n) — reducible to O(min(m,n)) with a rolling-row optimization",
  },
  sourceByLanguage: {
    cpp: {
      code: `int lcs(string s1, string s2) {
    int m = s1.size(), n = s2.size();
    vector<vector<int>> dp(m + 1, vector<int>(n + 1, 0));
    for (int i = 1; i <= m; i++) {
        for (int j = 1; j <= n; j++) {
            if (s1[i - 1] == s2[j - 1]) {
                dp[i][j] = dp[i - 1][j - 1] + 1;
            } else {
                dp[i][j] = max(dp[i - 1][j], dp[i][j - 1]);
            }
        }
    }
    return dp[m][n];
}`,
      lineMap: { "base-case": 3, compare: 6, fill: 7, done: 13 },
    },
    python: {
      code: `def lcs(s1, s2):
    m, n = len(s1), len(s2)
    dp = [[0] * (n + 1) for _ in range(m + 1)]
    for i in range(1, m + 1):
        for j in range(1, n + 1):
            if s1[i - 1] == s2[j - 1]:
                dp[i][j] = dp[i - 1][j - 1] + 1
            else:
                dp[i][j] = max(dp[i - 1][j], dp[i][j - 1])
    return dp[m][n]`,
      lineMap: { "base-case": 3, compare: 6, fill: 7, done: 10 },
    },
    java: {
      code: `int lcs(String s1, String s2) {
    int m = s1.length(), n = s2.length();
    int[][] dp = new int[m + 1][n + 1];
    for (int i = 1; i <= m; i++) {
        for (int j = 1; j <= n; j++) {
            if (s1.charAt(i - 1) == s2.charAt(j - 1)) {
                dp[i][j] = dp[i - 1][j - 1] + 1;
            } else {
                dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]);
            }
        }
    }
    return dp[m][n];
}`,
      lineMap: { "base-case": 3, compare: 6, fill: 7, done: 13 },
    },
    c: {
      code: `int lcs(char* s1, char* s2, int m, int n) {
    int dp[m + 1][n + 1];
    for (int i = 0; i <= m; i++) dp[i][0] = 0;
    for (int j = 0; j <= n; j++) dp[0][j] = 0;
    for (int i = 1; i <= m; i++) {
        for (int j = 1; j <= n; j++) {
            if (s1[i - 1] == s2[j - 1]) {
                dp[i][j] = dp[i - 1][j - 1] + 1;
            } else {
                dp[i][j] = dp[i - 1][j] > dp[i][j - 1] ? dp[i - 1][j] : dp[i][j - 1];
            }
        }
    }
    return dp[m][n];
}`,
      lineMap: { "base-case": 3, compare: 7, fill: 8, done: 14 },
    },
  },
};
