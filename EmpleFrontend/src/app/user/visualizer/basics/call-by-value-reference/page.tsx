"use client";

import { useMemo, useState, useEffect } from "react";
import { Play, RefreshCcw } from "lucide-react";
import { VisualizerWorkspace } from "@/components/workspace/VisualizerWorkspace";
import { ExecutionControls } from "@/components/workspace/ExecutionControls";
import { CodeEditorPanel } from "@/components/workspace/CodeEditorPanel";
import { StepExplanation } from "@/components/workspace/StepExplanation";
import { ComplexityPanel } from "@/components/workspace/ComplexityPanel";
import { MemoryVisualizer } from "@/components/visualizers/MemoryVisualizer";
import { PrimaryButton, SecondaryButton, OperationTabs } from "@/components/workspace/controls";
import { useExecutionPlayer } from "@/lib/engine/useExecutionPlayer";
import { DEFAULT_LANGUAGE, type Language } from "@/lib/engine/types";
import { findTopic } from "@/lib/topics/registry";
import { callByOperations } from "@/lib/topics/call-by-value-reference/operations";
import { callByLearnInfo } from "@/lib/topics/call-by-value-reference/meta";
import type { CallByState, CallByMode } from "@/lib/topics/call-by-value-reference/types";

const topic = findTopic("call-by-value-reference")!;

export default function CallByValueReferencePage() {
  const [mode, setMode] = useState<CallByMode>("value");
  const [language, setLanguage] = useState<Language>(DEFAULT_LANGUAGE);
  const [editedCode, setEditedCode] = useState("");

  const player = useExecutionPlayer<CallByState>();
  const operation = callByOperations.find((o) => o.id === mode)!;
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

  const displayState: CallByState = player.currentStep?.state ?? {
    callerValue: 10,
    calleeValue: null,
    mode,
    linked: false,
    highlightKind: "none",
  };

  const cells = [
    { id: "caller", label: "Caller: x", value: displayState.callerValue, highlightKind: displayState.highlightKind },
    ...(displayState.calleeValue !== null
      ? [{ id: "callee", label: "Function: x", value: displayState.calleeValue, highlightKind: displayState.highlightKind }]
      : []),
  ];

  return (
    <VisualizerWorkspace
      topic={topic}
      controls={
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-text-primary">Call by Value &amp; Reference</h2>
          <OperationTabs
            options={callByOperations.map((o) => ({ id: o.id as CallByMode, label: o.label }))}
            value={mode}
            onChange={(v) => {
              setMode(v);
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

          <ComplexityPanel learn={callByLearnInfo} complexity={operation.complexity} />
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
          loadToken={`${language}:${mode}`}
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
          <MemoryVisualizer cells={cells} arrows={[displayState.linked]} />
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
