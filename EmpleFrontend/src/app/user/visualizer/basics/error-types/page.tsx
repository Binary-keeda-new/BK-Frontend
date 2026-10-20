"use client";

import { useMemo, useState, useEffect } from "react";
import { Play, RefreshCcw } from "lucide-react";
import { VisualizerWorkspace } from "@/components/workspace/VisualizerWorkspace";
import { ExecutionControls } from "@/components/workspace/ExecutionControls";
import { CodeEditorPanel } from "@/components/workspace/CodeEditorPanel";
import { StepExplanation } from "@/components/workspace/StepExplanation";
import { ComplexityPanel } from "@/components/workspace/ComplexityPanel";
import { ErrorShowcaseVisualizer } from "@/components/visualizers/ErrorShowcaseVisualizer";
import { PrimaryButton, SecondaryButton, OperationTabs } from "@/components/workspace/controls";
import { useExecutionPlayer } from "@/lib/engine/useExecutionPlayer";
import { DEFAULT_LANGUAGE, type Language } from "@/lib/engine/types";
import { findTopic } from "@/lib/topics/registry";
import { errorTypeOperations } from "@/lib/topics/error-types/engine";
import { ERROR_OUTPUT_BY_LANGUAGE } from "@/lib/topics/error-types/code";
import { errorTypesLearnInfo } from "@/lib/topics/error-types/meta";
import type { ErrorExampleState } from "@/lib/topics/error-types/types";

const topic = findTopic("error-types")!;

type OpId = "syntax-error" | "runtime-error" | "logical-error";

export default function ErrorTypesPage() {
  const [opId, setOpId] = useState<OpId>("syntax-error");
  const [language, setLanguage] = useState<Language>(DEFAULT_LANGUAGE);
  const [editedCode, setEditedCode] = useState("");

  const player = useExecutionPlayer<ErrorExampleState>();
  const operation = errorTypeOperations.find((o) => o.id === opId)!;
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
    player.loadTrace(operation.run());
  }

  function reset() {
    player.loadTrace(null);
  }

  const baseState = player.currentStep?.state ?? null;
  const outputLines = useMemo(() => {
    if (!baseState) return [];
    if (!player.currentStep?.isFinal) return baseState.revealedOutputLines;
    const languageSpecific = ERROR_OUTPUT_BY_LANGUAGE[baseState.errorKind][language];
    return [...baseState.revealedOutputLines, ...languageSpecific];
  }, [baseState, player.currentStep, language]);

  return (
    <VisualizerWorkspace
      topic={topic}
      controls={
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-text-primary">Types of Errors</h2>
          <OperationTabs
            options={errorTypeOperations.map((o) => ({ id: o.id as OpId, label: o.label }))}
            value={opId}
            onChange={(v) => {
              setOpId(v);
              player.loadTrace(null);
            }}
          />
          <p className="text-xs text-text-secondary">{operation.description}</p>

          <div className="flex flex-wrap gap-2">
            <PrimaryButton onClick={run}>
              <Play size={14} className="mr-1 inline" /> Run
            </PrimaryButton>
            <SecondaryButton onClick={reset}>
              <RefreshCcw size={14} className="mr-1 inline" /> Reset
            </SecondaryButton>
          </div>

          <ComplexityPanel learn={errorTypesLearnInfo} complexity={operation.complexity} />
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
          <ErrorShowcaseVisualizer errorKind={baseState?.errorKind ?? null} outputLines={outputLines} />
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
