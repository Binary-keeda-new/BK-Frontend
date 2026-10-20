import type { ExecutionStep, ExecutionTrace, OperationDef } from "@/lib/engine/types";
import type { RotateMatrixState, RotateMatrixInput } from "./types";

function step(matrix: number[][], phase: RotateMatrixState["phase"], cells: [number, number][], tag: string, explanation: string, isFinal = false): ExecutionStep<RotateMatrixState> {
  return { state: { matrix: matrix.map((r) => [...r]), phase, highlightCells: cells }, tag, explanation, isFinal };
}

export function runRotateMatrix(input: RotateMatrixInput): ExecutionTrace<RotateMatrixState> {
  const matrix = input.matrix.map((r) => [...r]);
  const n = matrix.length;
  const steps: ExecutionStep<RotateMatrixState>[] = [];

  if (n === 0 || matrix.some((r) => r.length !== n)) {
    steps.push(step(matrix, "original", [], "error", "The matrix must be square (same number of rows and columns) to rotate in place.", true));
    return { operationLabel: "Rotate Image by 90°", steps };
  }

  steps.push(step(matrix, "original", [], "start", `Rotating a ${n}×${n} matrix 90° clockwise, in place, via transpose + row-reverse.`));

  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      const tmp = matrix[i][j];
      matrix[i][j] = matrix[j][i];
      matrix[j][i] = tmp;
      steps.push(step(matrix, "transpose", [[i, j], [j, i]], "transpose-swap", `Transpose: swap (${i}, ${j}) with (${j}, ${i}).`));
    }
  }

  for (let i = 0; i < n; i++) {
    let l = 0;
    let r = n - 1;
    while (l < r) {
      const tmp = matrix[i][l];
      matrix[i][l] = matrix[i][r];
      matrix[i][r] = tmp;
      steps.push(step(matrix, "reverse", [[i, l], [i, r]], "reverse-swap", `Reverse row ${i}: swap columns ${l} and ${r}.`));
      l++;
      r--;
    }
  }

  steps.push(step(matrix, "done", [], "done", "Rotation complete — the matrix is now rotated 90° clockwise.", true));
  return { operationLabel: "Rotate Image by 90°", steps };
}

export const rotateMatrixOperation: OperationDef<RotateMatrixInput, RotateMatrixState> = {
  id: "rotate-matrix",
  label: "Rotate 90° Clockwise",
  description: "Rotate a square matrix 90° clockwise in place: first transpose it (swap across the diagonal), then reverse every row.",
  run: runRotateMatrix,
  complexity: { time: { single: "O(n²)" }, space: "O(1) — rotated in place" },
  sourceByLanguage: {
    cpp: {
      code: `void rotate(vector<vector<int>>& m) {
    int n = m.size();
    for (int i = 0; i < n; i++) {
        for (int j = i + 1; j < n; j++) {
            swap(m[i][j], m[j][i]);
        }
    }
    for (int i = 0; i < n; i++) {
        reverse(m[i].begin(), m[i].end());
    }
}`,
      lineMap: { start: 1, "transpose-swap": 5, "reverse-swap": 9, done: 11 },
    },
    python: {
      code: `def rotate(m):
    n = len(m)
    for i in range(n):
        for j in range(i + 1, n):
            m[i][j], m[j][i] = m[j][i], m[i][j]
    for row in m:
        row.reverse()
    return m`,
      lineMap: { start: 1, "transpose-swap": 5, "reverse-swap": 7, done: 8 },
    },
    java: {
      code: `void rotate(int[][] m) {
    int n = m.length;
    for (int i = 0; i < n; i++) {
        for (int j = i + 1; j < n; j++) {
            int tmp = m[i][j];
            m[i][j] = m[j][i];
            m[j][i] = tmp;
        }
    }
    for (int[] row : m) {
        for (int l = 0, r = row.length - 1; l < r; l++, r--) {
            int tmp = row[l]; row[l] = row[r]; row[r] = tmp;
        }
    }
}`,
      lineMap: { start: 1, "transpose-swap": 7, "reverse-swap": 12, done: 15 },
    },
    c: {
      code: `void rotate(int m[][MAX_N], int n) {
    for (int i = 0; i < n; i++) {
        for (int j = i + 1; j < n; j++) {
            int tmp = m[i][j];
            m[i][j] = m[j][i];
            m[j][i] = tmp;
        }
    }
    for (int i = 0; i < n; i++) {
        for (int l = 0, r = n - 1; l < r; l++, r--) {
            int tmp = m[i][l];
            m[i][l] = m[i][r];
            m[i][r] = tmp;
        }
    }
}`,
      lineMap: { start: 1, "transpose-swap": 6, "reverse-swap": 12, done: 16 },
    },
  },
};
