"use client";

import { useMemo, useState, useEffect } from "react";
import { Play, RefreshCcw } from "lucide-react";
import { VisualizerWorkspace } from "@/components/workspace/VisualizerWorkspace";
import { ExecutionControls } from "@/components/workspace/ExecutionControls";
import { CodeEditorPanel } from "@/components/workspace/CodeEditorPanel";
import { StepExplanation } from "@/components/workspace/StepExplanation";
import { ComplexityPanel } from "@/components/workspace/ComplexityPanel";
import { SwitchCaseVisualizer } from "@/components/visualizers/SwitchCaseVisualizer";
import { Field, TextInput, PrimaryButton, SecondaryButton, ErrorBanner } from "@/components/workspace/controls";
import { useExecutionPlayer } from "@/lib/engine/useExecutionPlayer";
import { DEFAULT_LANGUAGE, type Language } from "@/lib/engine/types";
import { findTopic } from "@/lib/topics/registry";
import { switchCaseOperation } from "@/lib/topics/switch-case/engine";
import { switchCaseLearnInfo } from "@/lib/topics/switch-case/meta";
import type { SwitchCaseState } from "@/lib/topics/switch-case/types";

const topic = findTopic("switch-case")!;

export default function SwitchCasePage() {
  const [valueText, setValueText] = useState("5");
  const [error, setError] = useState<string | null>(null);
  const [language, setLanguage] = useState<Language>(DEFAULT_LANGUAGE);
  const [editedCode, setEditedCode] = useState("");

  const player = useExecutionPlayer<SwitchCaseState>();
  const originalCode = switchCaseOperation.sourceByLanguage[language]?.code ?? "";

  useEffect(() => {
    setEditedCode(originalCode);
  }, [originalCode]);

  const activeLine = useMemo(() => {
    const tag = player.currentStep?.tag;
    if (!tag) return null;
    return switchCaseOperation.sourceByLanguage[language]?.lineMap[tag] ?? null;
  }, [player.currentStep, language]);

  function run() {
    const value = parseInt(valueText, 10);
    if (Number.isNaN(value)) {
      setError("Enter a valid whole number.");
      return;
    }
    setError(null);
    player.loadTrace(switchCaseOperation.run({ value }));
  }

  function reset() {
    setError(null);
    player.loadTrace(null);
  }

  const displayState: SwitchCaseState = player.currentStep?.state ?? {
    value: parseInt(valueText, 10) || 0,
    checkedCases: [],
    matchedCase: null,
    output: null,
  };

  return (
    <VisualizerWorkspace
      topic={topic}
      controls={
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-text-primary">Switch Case</h2>
          <p className="text-xs text-text-secondary">{switchCaseOperation.description}</p>

          <Field label="Value" hint="Try 1-7 for a day name, or anything else for default">
            <TextInput type="number" value={valueText} onChange={(e) => setValueText(e.target.value)} aria-label="Value" />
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

          <ComplexityPanel learn={switchCaseLearnInfo} complexity={switchCaseOperation.complexity} />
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
          <SwitchCaseVisualizer state={displayState} />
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
