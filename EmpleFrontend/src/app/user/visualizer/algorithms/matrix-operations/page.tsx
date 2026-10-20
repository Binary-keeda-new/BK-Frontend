"use client";

import { useMemo, useState, useEffect } from "react";
import { RefreshCcw } from "lucide-react";
import { VisualizerWorkspace } from "@/components/workspace/VisualizerWorkspace";
import { ExecutionControls } from "@/components/workspace/ExecutionControls";
import { CodeEditorPanel } from "@/components/workspace/CodeEditorPanel";
import { StepExplanation } from "@/components/workspace/StepExplanation";
import { ComplexityPanel } from "@/components/workspace/ComplexityPanel";
import { MatrixGridVisualizer } from "@/components/visualizers/MatrixGridVisualizer";
import { Field, TextInput, PrimaryButton, SecondaryButton, ErrorBanner, OperationTabs } from "@/components/workspace/controls";
import { useExecutionPlayer } from "@/lib/engine/useExecutionPlayer";
import { DEFAULT_LANGUAGE, type Language } from "@/lib/engine/types";
import { findTopic } from "@/lib/topics/registry";
import { matrixOperations } from "@/lib/topics/matrix-operations/engine";
import { matrixOperationsLearnInfo } from "@/lib/topics/matrix-operations/meta";
import type { MatrixOpState } from "@/lib/topics/matrix-operations/types";

const topic = findTopic("matrix-operations")!;
const INITIAL_MATRIX = [
  [1, 2, 3],
  [4, 5, 6],
  [7, 8, 9],
];

type OpId = "insert-row" | "delete-row" | "update-cell";

function parseMatrix(text: string): number[][] | null {
  const rows = text.split(";").map((r) => r.trim()).filter(Boolean);
  if (rows.length === 0) return null;
  const matrix: number[][] = [];
  for (const row of rows) {
    const nums = row.split(",").map((s) => Number(s.trim()));
    if (nums.some(Number.isNaN)) return null;
    matrix.push(nums);
  }
  const cols = matrix[0].length;
  if (matrix.some((r) => r.length !== cols)) return null;
  return matrix;
}

export default function MatrixOperationsPage() {
  const [opId, setOpId] = useState<OpId>("insert-row");
  const [matrix, setMatrix] = useState<number[][]>(INITIAL_MATRIX);
  const [rowIndexInput, setRowIndexInput] = useState("1");
  const [rowValuesInput, setRowValuesInput] = useState("10, 11, 12");
  const [colInput, setColInput] = useState("1");
  const [valueInput, setValueInput] = useState("99");
  const [error, setError] = useState<string | null>(null);
  const [language, setLanguage] = useState<Language>(DEFAULT_LANGUAGE);
  const [editedCode, setEditedCode] = useState("");

  const player = useExecutionPlayer<MatrixOpState>();
  const operation = matrixOperations[opId];
  const originalCode = operation.sourceByLanguage[language]?.code ?? "";

  useEffect(() => {
    setEditedCode(originalCode);
  }, [originalCode]);

  const activeLine = useMemo(() => {
    const tag = player.currentStep?.tag;
    if (!tag) return null;
    return operation.sourceByLanguage[language]?.lineMap[tag] ?? null;
  }, [player.currentStep, operation, language]);

  function execute() {
    setError(null);
    const rowIndex = parseInt(rowIndexInput, 10);
    let trace;
    if (opId === "insert-row") {
      const values = rowValuesInput.split(",").map((s) => Number(s.trim()));
      if (Number.isNaN(rowIndex) || values.some(Number.isNaN)) {
        setError("Enter a valid row index and comma-separated values.");
        return;
      }
      trace = operation.run({ matrix, rowIndex, values } as never);
    } else if (opId === "delete-row") {
      if (Number.isNaN(rowIndex)) {
        setError("Enter a valid row index.");
        return;
      }
      trace = operation.run({ matrix, rowIndex } as never);
    } else {
      const row = rowIndex;
      const col = parseInt(colInput, 10);
      const value = Number(valueInput);
      if (Number.isNaN(row) || Number.isNaN(col) || Number.isNaN(value)) {
        setError("Enter valid numeric row, column, and value.");
        return;
      }
      trace = operation.run({ matrix, row, col, value } as never);
    }

    const last = trace.steps[trace.steps.length - 1];
    if (last.tag === "error") {
      setError(last.explanation);
    } else {
      setMatrix(last.state.matrix);
    }
    player.loadTrace(trace);
  }

  function reset() {
    setMatrix(INITIAL_MATRIX);
    setError(null);
    player.loadTrace(null);
  }

  const displayState: MatrixOpState = player.currentStep?.state ?? { matrix, highlightKind: "none", highlightCells: [] };

  return (
    <VisualizerWorkspace
      topic={topic}
      controls={
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-text-primary">Matrix Operations</h2>
          <OperationTabs
            options={[
              { id: "insert-row" as OpId, label: "Insert Row" },
              { id: "delete-row" as OpId, label: "Delete Row" },
              { id: "update-cell" as OpId, label: "Update Cell" },
            ]}
            value={opId}
            onChange={(v) => {
              setOpId(v);
              setError(null);
              player.loadTrace(null);
            }}
          />
          <p className="text-xs text-text-secondary">{operation.description}</p>

          {(opId === "insert-row" || opId === "delete-row") && (
            <Field label="Row index">
              <TextInput type="number" value={rowIndexInput} onChange={(e) => setRowIndexInput(e.target.value)} aria-label="Row index" />
            </Field>
          )}
          {opId === "insert-row" && (
            <Field label="Row values (comma-separated)">
              <TextInput value={rowValuesInput} onChange={(e) => setRowValuesInput(e.target.value)} aria-label="Row values" />
            </Field>
          )}
          {opId === "update-cell" && (
            <>
              <Field label="Column">
                <TextInput type="number" value={colInput} onChange={(e) => setColInput(e.target.value)} aria-label="Column" />
              </Field>
              <Field label="New value">
                <TextInput type="number" value={valueInput} onChange={(e) => setValueInput(e.target.value)} aria-label="New value" />
              </Field>
            </>
          )}

          <ErrorBanner message={error} />

          <div className="flex flex-wrap gap-2">
            <PrimaryButton onClick={execute}>Execute</PrimaryButton>
            <SecondaryButton onClick={reset}>
              <RefreshCcw size={14} className="mr-1 inline" /> Reset
            </SecondaryButton>
          </div>

          <ComplexityPanel learn={matrixOperationsLearnInfo} complexity={operation.complexity} />
        </div>
      }
      code={
        <CodeEditorPanel
          language={language}
          onLanguageChange={setLanguage}
          code={editedCode}
          originalCode={originalCode}
          onCodeChange={setEditedCode}
          activeLine={activeLine}
          loadToken={`${language}:${opId}`}
        />
      }
      visualization={
        <div className="space-y-4">
          <ExecutionControls
            isPlaying={player.isPlaying}
            stepIndex={player.stepIndex}
            totalSteps={player.totalSteps}
            speed={player.speed}
            onPlay={player.play}
            onPause={player.pause}
            onNext={player.next}
            onPrevious={player.previous}
            onReset={player.reset}
            onSpeedChange={player.setSpeed}
          />
          <MatrixGridVisualizer matrix={displayState.matrix} highlightKind={displayState.highlightKind} highlightCells={displayState.highlightCells} />
          <StepExplanation
            explanation={player.currentStep?.explanation ?? null}
            isFinal={player.currentStep?.isFinal}
            metrics={player.currentStep?.metrics}
          />
        </div>
      }
    />
  );
}
