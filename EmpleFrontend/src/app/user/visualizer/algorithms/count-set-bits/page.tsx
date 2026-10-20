"use client";

import { useMemo, useState, useEffect } from "react";
import { Play, RefreshCcw } from "lucide-react";
import { VisualizerWorkspace } from "@/components/workspace/VisualizerWorkspace";
import { ExecutionControls } from "@/components/workspace/ExecutionControls";
import { CodeEditorPanel } from "@/components/workspace/CodeEditorPanel";
import { StepExplanation } from "@/components/workspace/StepExplanation";
import { ComplexityPanel } from "@/components/workspace/ComplexityPanel";
import { CountSetBitsVisualizer } from "@/components/visualizers/CountSetBitsVisualizer";
import { Field, TextInput, PrimaryButton, SecondaryButton, ErrorBanner, OperationTabs } from "@/components/workspace/controls";
import { useExecutionPlayer } from "@/lib/engine/useExecutionPlayer";
import { DEFAULT_LANGUAGE, type Language } from "@/lib/engine/types";
import { findTopic } from "@/lib/topics/registry";
import { countSetBitsOperations } from "@/lib/topics/count-set-bits/operations";
import { countSetBitsLearnInfo } from "@/lib/topics/count-set-bits/meta";
import type { CountSetBitsState } from "@/lib/topics/count-set-bits/types";

const topic = findTopic("count-set-bits")!;

type OpId = "naive" | "kernighan";

export default function CountSetBitsPage() {
  const [opId, setOpId] = useState<OpId>("naive");
  const [valueText, setValueText] = useState("13");
  const [error, setError] = useState<string | null>(null);
  const [language, setLanguage] = useState<Language>(DEFAULT_LANGUAGE);
  const [editedCode, setEditedCode] = useState("");

  const player = useExecutionPlayer<CountSetBitsState>();
  const operation = countSetBitsOperations.find((o) => o.id === opId)!;
  const originalCode = operation.sourceByLanguage[language]?.code ?? "";

  useEffect(() => {
    setEditedCode(originalCode);
  }, [originalCode]);

  const activeLine = useMemo(() => {
    const tag = player.currentStep?.tag;
    if (!tag) return null;
    return operation.sourceByLanguage[language]?.lineMap[tag] ?? null;
  }, [player.currentStep, operation, language]);

  function run() {
    const value = parseInt(valueText, 10);
    if (Number.isNaN(value) || value < 0 || value > 255) {
      setError("Enter a whole number between 0 and 255 (fits in 8 bits).");
      return;
    }
    setError(null);
    player.loadTrace(operation.run({ value }));
  }

  function reset() {
    setError(null);
    player.loadTrace(null);
  }

  const parsedValue = parseInt(valueText, 10);
  const displayState: CountSetBitsState = player.currentStep?.state ?? {
    original: Number.isNaN(parsedValue) ? 0 : parsedValue,
    bits: 8,
    mode: opId,
    displayValue: Number.isNaN(parsedValue) ? 0 : parsedValue,
    highlightPositions: [],
    count: 0,
  };

  return (
    <VisualizerWorkspace
      topic={topic}
      controls={
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-text-primary">Count Set Bits</h2>
          <OperationTabs
            options={countSetBitsOperations.map((o) => ({ id: o.id as OpId, label: o.label }))}
            value={opId}
            onChange={(v) => {
              setOpId(v);
              setError(null);
              player.loadTrace(null);
            }}
          />
          <p className="text-xs text-text-secondary">{operation.description}</p>

          <Field label="Number (0-255)">
            <TextInput type="number" value={valueText} onChange={(e) => setValueText(e.target.value)} aria-label="Number" />
          </Field>

          <ErrorBanner message={error} />

          <div className="flex flex-wrap gap-2">
            <PrimaryButton onClick={run}>
              <Play size={14} className="mr-1 inline" /> Run
            </PrimaryButton>
            <SecondaryButton onClick={reset}>
              <RefreshCcw size={14} className="mr-1 inline" /> Reset
            </SecondaryButton>
          </div>

          <ComplexityPanel learn={countSetBitsLearnInfo} complexity={operation.complexity} />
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
          <CountSetBitsVisualizer state={displayState} />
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
