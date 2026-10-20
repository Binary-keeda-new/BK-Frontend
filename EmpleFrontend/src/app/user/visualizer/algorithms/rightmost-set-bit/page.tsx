"use client";

import { useMemo, useState, useEffect } from "react";
import { Play, RefreshCcw } from "lucide-react";
import { VisualizerWorkspace } from "@/components/workspace/VisualizerWorkspace";
import { ExecutionControls } from "@/components/workspace/ExecutionControls";
import { CodeEditorPanel } from "@/components/workspace/CodeEditorPanel";
import { StepExplanation } from "@/components/workspace/StepExplanation";
import { ComplexityPanel } from "@/components/workspace/ComplexityPanel";
import { RightmostSetBitVisualizer } from "@/components/visualizers/RightmostSetBitVisualizer";
import { Field, TextInput, PrimaryButton, SecondaryButton, ErrorBanner } from "@/components/workspace/controls";
import { useExecutionPlayer } from "@/lib/engine/useExecutionPlayer";
import { DEFAULT_LANGUAGE, type Language } from "@/lib/engine/types";
import { findTopic } from "@/lib/topics/registry";
import { rightmostSetBitOperation } from "@/lib/topics/rightmost-set-bit/engine";
import { rightmostSetBitLearnInfo } from "@/lib/topics/rightmost-set-bit/meta";
import type { RightmostSetBitState } from "@/lib/topics/rightmost-set-bit/types";

const topic = findTopic("rightmost-set-bit")!;

export default function RightmostSetBitPage() {
  const [valueText, setValueText] = useState("12");
  const [error, setError] = useState<string | null>(null);
  const [language, setLanguage] = useState<Language>(DEFAULT_LANGUAGE);
  const [editedCode, setEditedCode] = useState("");

  const player = useExecutionPlayer<RightmostSetBitState>();
  const originalCode = rightmostSetBitOperation.sourceByLanguage[language]?.code ?? "";

  useEffect(() => {
    setEditedCode(originalCode);
  }, [originalCode]);

  const activeLine = useMemo(() => {
    const tag = player.currentStep?.tag;
    if (!tag) return null;
    return rightmostSetBitOperation.sourceByLanguage[language]?.lineMap[tag] ?? null;
  }, [player.currentStep, language]);

  function run() {
    const value = parseInt(valueText, 10);
    if (Number.isNaN(value) || value < 0 || value > 255) {
      setError("Enter a whole number between 0 and 255.");
      return;
    }
    setError(null);
    player.loadTrace(rightmostSetBitOperation.run({ value }));
  }

  function reset() {
    setError(null);
    player.loadTrace(null);
  }

  const parsedValue = parseInt(valueText, 10);
  const displayState: RightmostSetBitState = player.currentStep?.state ?? {
    value: Number.isNaN(parsedValue) ? 0 : parsedValue,
    bits: 8,
    negated: 0,
    result: 0,
    stage: "original",
  };

  return (
    <VisualizerWorkspace
      topic={topic}
      controls={
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-text-primary">Rightmost Set Bit</h2>
          <p className="text-xs text-text-secondary">{rightmostSetBitOperation.description}</p>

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

          <ComplexityPanel learn={rightmostSetBitLearnInfo} complexity={rightmostSetBitOperation.complexity} />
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
          <RightmostSetBitVisualizer state={displayState} />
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
