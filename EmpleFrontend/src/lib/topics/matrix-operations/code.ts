import type { SourceByLanguage } from "@/lib/engine/types";

export const insertRowCode: SourceByLanguage = {
  cpp: {
    code: `void insertRow(vector<vector<int>>& m, int rowIndex, vector<int> values) {
    m.insert(m.begin() + rowIndex, values);
}`,
    lineMap: { start: 1, done: 2 },
  },
  python: {
    code: `def insert_row(matrix, row_index, values):
    matrix.insert(row_index, values)
    return matrix`,
    lineMap: { start: 1, done: 2 },
  },
  java: {
    code: `List<int[]> insertRow(List<int[]> m, int rowIndex, int[] values) {
    m.add(rowIndex, values);
    return m;
}`,
    lineMap: { start: 1, done: 2 },
  },
  c: {
    code: `void insertRow(int m[][MAX_COLS], int* rows, int rowIndex, int values[], int cols) {
    for (int r = *rows; r > rowIndex; r--) {
        memcpy(m[r], m[r - 1], cols * sizeof(int));
    }
    memcpy(m[rowIndex], values, cols * sizeof(int));
    (*rows)++;
}`,
    lineMap: { start: 1, done: 4 },
  },
};

export const deleteRowCode: SourceByLanguage = {
  cpp: {
    code: `void deleteRow(vector<vector<int>>& m, int rowIndex) {
    m.erase(m.begin() + rowIndex);
}`,
    lineMap: { start: 1, done: 2 },
  },
  python: {
    code: `def delete_row(matrix, row_index):
    matrix.pop(row_index)
    return matrix`,
    lineMap: { start: 1, done: 2 },
  },
  java: {
    code: `List<int[]> deleteRow(List<int[]> m, int rowIndex) {
    m.remove(rowIndex);
    return m;
}`,
    lineMap: { start: 1, done: 2 },
  },
  c: {
    code: `void deleteRow(int m[][MAX_COLS], int* rows, int rowIndex, int cols) {
    for (int r = rowIndex; r < *rows - 1; r++) {
        memcpy(m[r], m[r + 1], cols * sizeof(int));
    }
    (*rows)--;
}`,
    lineMap: { start: 1, done: 4 },
  },
};

export const updateCellCode: SourceByLanguage = {
  cpp: {
    code: `void updateCell(vector<vector<int>>& m, int row, int col, int value) {
    m[row][col] = value;
}`,
    lineMap: { start: 1, done: 2 },
  },
  python: {
    code: `def update_cell(matrix, row, col, value):
    matrix[row][col] = value
    return matrix`,
    lineMap: { start: 1, done: 2 },
  },
  java: {
    code: `void updateCell(int[][] m, int row, int col, int value) {
    m[row][col] = value;
}`,
    lineMap: { start: 1, done: 2 },
  },
  c: {
    code: `void updateCell(int m[][MAX_COLS], int row, int col, int value) {
    m[row][col] = value;
}`,
    lineMap: { start: 1, done: 2 },
  },
};
