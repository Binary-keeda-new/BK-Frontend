import type { ExecutionStep, ExecutionTrace, OperationDef } from "@/lib/engine/types";
import type { MatrixOpState, InsertRowInput, DeleteRowInput, UpdateCellInput } from "./types";
import { insertRowCode, deleteRowCode, updateCellCode } from "./code";

function step(matrix: number[][], highlightKind: MatrixOpState["highlightKind"], highlightCells: [number, number][], tag: string, explanation: string, isFinal = false): ExecutionStep<MatrixOpState> {
  return { state: { matrix: matrix.map((r) => [...r]), highlightKind, highlightCells }, tag, explanation, isFinal };
}

export function runInsertRow(input: InsertRowInput): ExecutionTrace<MatrixOpState> {
  const matrix = input.matrix.map((r) => [...r]);
  const steps: ExecutionStep<MatrixOpState>[] = [];

  if (input.rowIndex < 0 || input.rowIndex > matrix.length) {
    steps.push(step(matrix, "none", [], "error", `Row index ${input.rowIndex} is out of bounds [0, ${matrix.length}].`, true));
    return { operationLabel: "Insert Row", steps };
  }
  if (matrix.length > 0 && input.values.length !== matrix[0].length) {
    steps.push(step(matrix, "none", [], "error", `The new row must have ${matrix[0].length} values to match the existing columns.`, true));
    return { operationLabel: "Insert Row", steps };
  }

  steps.push(step(matrix, "active", [], "start", `Inserting a new row at index ${input.rowIndex}.`));
  matrix.splice(input.rowIndex, 0, [...input.values]);
  const cells: [number, number][] = input.values.map((_, c) => [input.rowIndex, c]);
  steps.push(step(matrix, "new", cells, "done", `Row inserted. Matrix now has ${matrix.length} rows.`, true));
  return { operationLabel: "Insert Row", steps };
}

export function runDeleteRow(input: DeleteRowInput): ExecutionTrace<MatrixOpState> {
  const matrix = input.matrix.map((r) => [...r]);
  const steps: ExecutionStep<MatrixOpState>[] = [];

  if (input.rowIndex < 0 || input.rowIndex >= matrix.length) {
    steps.push(step(matrix, "none", [], "error", `Row index ${input.rowIndex} is out of bounds [0, ${matrix.length - 1}].`, true));
    return { operationLabel: "Delete Row", steps };
  }

  const cells: [number, number][] = matrix[input.rowIndex].map((_, c) => [input.rowIndex, c]);
  steps.push(step(matrix, "removed", cells, "start", `Removing row ${input.rowIndex}.`));
  matrix.splice(input.rowIndex, 1);
  steps.push(step(matrix, "none", [], "done", `Row removed. Matrix now has ${matrix.length} rows.`, true));
  return { operationLabel: "Delete Row", steps };
}

export function runUpdateCell(input: UpdateCellInput): ExecutionTrace<MatrixOpState> {
  const matrix = input.matrix.map((r) => [...r]);
  const steps: ExecutionStep<MatrixOpState>[] = [];

  if (input.row < 0 || input.row >= matrix.length || input.col < 0 || input.col >= (matrix[0]?.length ?? 0)) {
    steps.push(step(matrix, "none", [], "error", `Cell (${input.row}, ${input.col}) is out of bounds.`, true));
    return { operationLabel: "Update Cell", steps };
  }

  const old = matrix[input.row][input.col];
  steps.push(step(matrix, "active", [[input.row, input.col]], "start", `Updating cell (${input.row}, ${input.col}): ${old} → ${input.value}.`));
  matrix[input.row][input.col] = input.value;
  steps.push(step(matrix, "new", [[input.row, input.col]], "done", `Cell updated.`, true));
  return { operationLabel: "Update Cell", steps };
}

export const matrixOperations = {
  "insert-row": {
    id: "insert-row",
    label: "Insert Row",
    description: "Insert a new row of values at a chosen position.",
    run: (input: InsertRowInput) => runInsertRow(input),
    sourceByLanguage: insertRowCode,
    complexity: { time: { single: "O(rows × cols) to shift later rows" }, space: "O(cols)" },
  } as OperationDef<InsertRowInput, MatrixOpState>,
  "delete-row": {
    id: "delete-row",
    label: "Delete Row",
    description: "Remove the row at a chosen position.",
    run: (input: DeleteRowInput) => runDeleteRow(input),
    sourceByLanguage: deleteRowCode,
    complexity: { time: { single: "O(rows × cols)" }, space: "O(1)" },
  } as OperationDef<DeleteRowInput, MatrixOpState>,
  "update-cell": {
    id: "update-cell",
    label: "Update Cell",
    description: "Overwrite the value stored at a given (row, column) position.",
    run: (input: UpdateCellInput) => runUpdateCell(input),
    sourceByLanguage: updateCellCode,
    complexity: { time: { single: "O(1)" }, space: "O(1)" },
  } as OperationDef<UpdateCellInput, MatrixOpState>,
};
