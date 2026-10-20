import type { ExecutionStep, ExecutionTrace, OperationDef } from "@/lib/engine/types";
import type { PalindromicPartitioningState, PalindromicPartitioningInput } from "./types";

function cloneIsPalin(isPalin: (boolean | null)[][]): (boolean | null)[][] {
  return isPalin.map((row) => [...row]);
}

function step(
  s: string,
  isPalin: (boolean | null)[][],
  cuts: (number | null)[],
  phase: PalindromicPartitioningState["phase"],
  activeCell: [number, number] | null,
  activeIndex: number | null,
  tag: string,
  explanation: string,
  isFinal = false
): ExecutionStep<PalindromicPartitioningState> {
  return { state: { s, isPalin: cloneIsPalin(isPalin), cuts: [...cuts], phase, activeCell, activeIndex }, tag, explanation, isFinal };
}

export function runPalindromicPartitioning(input: PalindromicPartitioningInput): ExecutionTrace<PalindromicPartitioningState> {
  const { s } = input;
  const n = s.length;
  const steps: ExecutionStep<PalindromicPartitioningState>[] = [];

  const isPalin: (boolean | null)[][] = Array.from({ length: n }, () => new Array<boolean | null>(n).fill(false));
  const cuts: (number | null)[] = new Array(n).fill(null);

  for (let i = 0; i < n; i++) isPalin[i][i] = true;
  steps.push(step(s, isPalin, cuts, "palindrome-check", null, null, "palin-base", "Every single character is trivially a palindrome."));

  for (let len = 2; len <= n; len++) {
    for (let i = 0; i + len - 1 < n; i++) {
      const j = i + len - 1;
      const ok = s[i] === s[j] && (len === 2 || isPalin[i + 1][j - 1] === true);
      isPalin[i][j] = ok;
      steps.push(
        step(
          s,
          isPalin,
          cuts,
          "palindrome-check",
          [i, j],
          null,
          "palin-fill",
          `isPalindrome[${i}][${j}] = ${ok} — comparing s[${i}]='${s[i]}' with s[${j}]='${s[j]}'${len > 2 ? ", and the inner substring" : ""}.`
        )
      );
    }
  }

  for (let j = 0; j < n; j++) {
    if (isPalin[0][j]) {
      cuts[j] = 0;
      steps.push(step(s, isPalin, cuts, "cuts", null, j, "cuts-fill", `s[0..${j}] is itself a palindrome — cuts[${j}] = 0.`));
    } else {
      let best: number | null = null;
      for (let i = 1; i <= j; i++) {
        if (isPalin[i][j] && cuts[i - 1] !== null) {
          const candidate = (cuts[i - 1] as number) + 1;
          if (best === null || candidate < best) best = candidate;
        }
      }
      cuts[j] = best;
      steps.push(step(s, isPalin, cuts, "cuts", null, j, "cuts-fill", `cuts[${j}] = ${best} (best cut point found among palindromic suffixes ending at ${j}).`));
    }
  }

  steps.push(step(s, isPalin, cuts, "done", null, n - 1, "done", `Minimum cuts needed so every piece is a palindrome = ${cuts[n - 1]}.`, true));
  return { operationLabel: "Compute Min Cuts", steps };
}

export const palindromicPartitioningOperation: OperationDef<PalindromicPartitioningInput, PalindromicPartitioningState> = {
  id: "compute",
  label: "Compute Min Cuts",
  description:
    "Two-phase DP: first mark every substring that's a palindrome, then find the fewest cuts needed so every piece between cuts is one of those palindromes.",
  run: runPalindromicPartitioning,
  complexity: {
    time: { single: "O(n²)" },
    space: "O(n²) for the palindrome table, O(n) for the cuts array",
  },
  sourceByLanguage: {
    cpp: {
      code: `int minCuts(string s) {
    int n = s.size();
    vector<vector<bool>> isPalin(n, vector<bool>(n, false));
    for (int i = 0; i < n; i++) isPalin[i][i] = true;
    for (int len = 2; len <= n; len++) {
        for (int i = 0; i + len - 1 < n; i++) {
            int j = i + len - 1;
            if (s[i] == s[j] && (len == 2 || isPalin[i + 1][j - 1])) {
                isPalin[i][j] = true;
            }
        }
    }
    vector<int> cuts(n, 0);
    for (int j = 0; j < n; j++) {
        if (isPalin[0][j]) {
            cuts[j] = 0;
        } else {
            cuts[j] = INT_MAX;
            for (int i = 1; i <= j; i++) {
                if (isPalin[i][j]) {
                    cuts[j] = min(cuts[j], cuts[i - 1] + 1);
                }
            }
        }
    }
    return cuts[n - 1];
}`,
      lineMap: { "palin-base": 4, "palin-fill": 9, "cuts-fill": 15, done: 26 },
    },
    python: {
      code: `def min_cuts(s):
    n = len(s)
    is_palin = [[False] * n for _ in range(n)]
    for i in range(n):
        is_palin[i][i] = True
    for length in range(2, n + 1):
        for i in range(n - length + 1):
            j = i + length - 1
            if s[i] == s[j] and (length == 2 or is_palin[i + 1][j - 1]):
                is_palin[i][j] = True
    cuts = [0] * n
    for j in range(n):
        if is_palin[0][j]:
            cuts[j] = 0
        else:
            cuts[j] = float('inf')
            for i in range(1, j + 1):
                if is_palin[i][j]:
                    cuts[j] = min(cuts[j], cuts[i - 1] + 1)
    return cuts[n - 1]`,
      lineMap: { "palin-base": 5, "palin-fill": 10, "cuts-fill": 13, done: 20 },
    },
    java: {
      code: `int minCuts(String s) {
    int n = s.length();
    boolean[][] isPalin = new boolean[n][n];
    for (int i = 0; i < n; i++) isPalin[i][i] = true;
    for (int len = 2; len <= n; len++) {
        for (int i = 0; i + len - 1 < n; i++) {
            int j = i + len - 1;
            if (s.charAt(i) == s.charAt(j) && (len == 2 || isPalin[i + 1][j - 1])) {
                isPalin[i][j] = true;
            }
        }
    }
    int[] cuts = new int[n];
    for (int j = 0; j < n; j++) {
        if (isPalin[0][j]) {
            cuts[j] = 0;
        } else {
            cuts[j] = Integer.MAX_VALUE;
            for (int i = 1; i <= j; i++) {
                if (isPalin[i][j]) {
                    cuts[j] = Math.min(cuts[j], cuts[i - 1] + 1);
                }
            }
        }
    }
    return cuts[n - 1];
}`,
      lineMap: { "palin-base": 4, "palin-fill": 9, "cuts-fill": 15, done: 26 },
    },
    c: {
      code: `int minCuts(char* s, int n) {
    int isPalin[n][n];
    for (int i = 0; i < n; i++)
        for (int j = 0; j < n; j++)
            isPalin[i][j] = 0;
    for (int i = 0; i < n; i++) isPalin[i][i] = 1;
    for (int len = 2; len <= n; len++) {
        for (int i = 0; i + len - 1 < n; i++) {
            int j = i + len - 1;
            if (s[i] == s[j] && (len == 2 || isPalin[i + 1][j - 1])) {
                isPalin[i][j] = 1;
            }
        }
    }
    int cuts[n];
    for (int j = 0; j < n; j++) {
        if (isPalin[0][j]) {
            cuts[j] = 0;
        } else {
            cuts[j] = 1000000;
            for (int i = 1; i <= j; i++) {
                if (isPalin[i][j] && cuts[i - 1] + 1 < cuts[j]) {
                    cuts[j] = cuts[i - 1] + 1;
                }
            }
        }
    }
    return cuts[n - 1];
}`,
      lineMap: { "palin-base": 6, "palin-fill": 11, "cuts-fill": 17, done: 28 },
    },
  },
};
