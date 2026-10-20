"use client";

import { useMemo, useState, useEffect } from "react";
import { RefreshCcw, Play } from "lucide-react";
import { VisualizerWorkspace } from "@/components/workspace/VisualizerWorkspace";
import { ExecutionControls } from "@/components/workspace/ExecutionControls";
import { CodeEditorPanel } from "@/components/workspace/CodeEditorPanel";
import { StepExplanation } from "@/components/workspace/StepExplanation";
import { ComplexityPanel } from "@/components/workspace/ComplexityPanel";
import { MatrixGridVisualizer } from "@/components/visualizers/MatrixGridVisualizer";
import { Field, TextInput, PrimaryButton, SecondaryButton, ErrorBanner } from "@/components/workspace/controls";
import { useExecutionPlayer } from "@/lib/engine/useExecutionPlayer";
import { DEFAULT_LANGUAGE, type Language } from "@/lib/engine/types";
import { findTopic } from "@/lib/topics/registry";
import { rotateMatrixOperation } from "@/lib/topics/rotate-matrix-90/engine";
import { rotateMatrixLearnInfo } from "@/lib/topics/rotate-matrix-90/meta";
import type { RotateMatrixState } from "@/lib/topics/rotate-matrix-90/types";

const topic = findTopic("rotate-matrix-90")!;
const INITIAL_MATRIX = [
  [1, 2, 3],
  [4, 5, 6],
  [7, 8, 9],
];

function parseMatrix(text: string): number[][] | null {
  const rows = text.split(";").map((r) => r.trim()).filter(Boolean);
  if (rows.length === 0) return null;
  const matrix: number[][] = [];
  for (const row of rows) {
    const nums = row.split(",").map((s) => Number(s.trim()));
    if (nums.some(Number.isNaN)) return null;
    matrix.push(nums);
  }
  if (matrix.some((r) => r.length !== matrix.length)) return null;
  return matrix;
}

export default function RotateMatrix90Page() {
  const [text, setText] = useState("1, 2, 3; 4, 5, 6; 7, 8, 9");
  const [error, setError] = useState<string | null>(null);
  const [language, setLanguage] = useState<Language>(DEFAULT_LANGUAGE);
  const [editedCode, setEditedCode] = useState("");

  const player = useExecutionPlayer<RotateMatrixState>();
  const originalCode = rotateMatrixOperation.sourceByLanguage[language]?.code ?? "";

  useEffect(() => {
    setEditedCode(originalCode);
  }, [originalCode]);

  const activeLine = useMemo(() => {
    const tag = player.currentStep?.tag;
    if (!tag) return null;
    return rotateMatrixOperation.sourceByLanguage[language]?.lineMap[tag] ?? null;
  }, [player.currentStep, language]);

  function run() {
    const matrix = parseMatrix(text);
    if (!matrix) {
      setError('Enter a square matrix like "1, 2, 3; 4, 5, 6; 7, 8, 9" (rows separated by ";").');
      return;
    }
    setError(null);
    player.loadTrace(rotateMatrixOperation.run({ matrix }));
  }

  function reset() {
    setText("1, 2, 3; 4, 5, 6; 7, 8, 9");
    setError(null);
    player.loadTrace(null);
  }

  const parsed = parseMatrix(text) ?? [];
  const displayState: RotateMatrixState = player.currentStep?.state ?? { matrix: parsed, phase: "original", highlightCells: [] };
  const highlightKind = displayState.phase === "transpose" ? "swap-a" : displayState.phase === "reverse" ? "swap-b" : "none";

  return (
    <VisualizerWorkspace
      topic={topic}
      controls={
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-text-primary">Rotate Image by 90°</h2>
          <p className="text-xs text-text-secondary">{rotateMatrixOperation.description}</p>

          <Field label="Square matrix" hint='Rows separated by ";", values by ","'>
            <TextInput value={text} onChange={(e) => setText(e.target.value)} aria-label="Matrix" />
          </Field>

          <ErrorBanner message={error} />

          <div className="flex flex-wrap gap-2">
            <PrimaryButton onClick={run}>
              <Play size={14} className="mr-1 inline" /> Rotate
            </PrimaryButton>
            <SecondaryButton onClick={reset}>
              <RefreshCcw size={14} className="mr-1 inline" /> Reset
            </SecondaryButton>
          </div>

          <ComplexityPanel learn={rotateMatrixLearnInfo} complexity={rotateMatrixOperation.complexity} />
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
          loadToken={language}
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
          <MatrixGridVisualizer matrix={displayState.matrix} highlightKind={highlightKind} highlightCells={displayState.highlightCells} />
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
