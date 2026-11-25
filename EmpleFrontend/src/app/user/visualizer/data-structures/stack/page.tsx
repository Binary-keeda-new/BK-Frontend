"use client";

import { useMemo, useState, useEffect } from "react";
import { RefreshCcw } from "lucide-react";
import { VisualizerWorkspace } from "@/components/workspace/VisualizerWorkspace";
import { ExecutionControls } from "@/components/workspace/ExecutionControls";
import { CodeEditorPanel } from "@/components/workspace/CodeEditorPanel";
import { StepExplanation } from "@/components/workspace/StepExplanation";
import { ComplexityPanel } from "@/components/workspace/ComplexityPanel";
import { StackVisualizer } from "@/components/visualizers/StackVisualizer";
import { Field, TextInput, PrimaryButton, SecondaryButton, ErrorBanner, OperationTabs } from "@/components/workspace/controls";
import { useExecutionPlayer } from "@/lib/engine/useExecutionPlayer";
import { DEFAULT_LANGUAGE, type Language } from "@/lib/engine/types";
import { findTopic } from "@/lib/topics/registry";
import { stackOperations } from "@/lib/topics/stack/operations";
import { stackLearnInfo } from "@/lib/topics/stack/meta";
import type { StackState } from "@/lib/topics/stack/types";

const topic = findTopic("stack")!;
const INITIAL_STACK = [5, 12, 8];

type OpId = "push" | "pop" | "peek" | "is-empty";

export default function StackPage() {
  const [opId, setOpId] = useState<OpId>("push");
  const [baseStack, setBaseStack] = useState<number[]>(INITIAL_STACK);
  const [valueInput, setValueInput] = useState("10");
  const [error, setError] = useState<string | null>(null);
  const [language, setLanguage] = useState<Language>(DEFAULT_LANGUAGE);
  const [editedCode, setEditedCode] = useState("");

  const player = useExecutionPlayer<StackState>();
  const operation = stackOperations.find((o) => o.id === opId)!;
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
    let trace;
    if (opId === "push") {
      const val = parseInt(valueInput, 10);
      if (Number.isNaN(val)) {
        setError("Enter a valid numeric value.");
        return;
      }
      trace = operation.run({ stack: baseStack, value: val });
    } else {
      trace = operation.run({ stack: baseStack });
    }
    const lastStep = trace.steps[trace.steps.length - 1];
    if (lastStep.tag === "error") {
      setError(lastStep.explanation);
    } else {
      setBaseStack(lastStep.state.stack);
    }
    player.loadTrace(trace);
  }

  function resetStack() {
    setBaseStack(INITIAL_STACK);
    setError(null);
    player.loadTrace(null);
  }

  const displayState: StackState = player.currentStep?.state ?? {
    stack: baseStack,
    highlight: null,
    kind: "none",
    top: baseStack.length - 1,
  };

  return (
    <VisualizerWorkspace
      topic={topic}
      controls={
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-text-primary">Stack Operations</h2>
          <OperationTabs
            options={stackOperations.map((o) => ({ id: o.id as OpId, label: o.label }))}
            value={opId}
            onChange={(v) => {
              setOpId(v);
              setError(null);
              player.loadTrace(null);
            }}
          />
          <p className="text-xs text-text-secondary">{operation.description}</p>

          {opId === "push" && (
            <Field label="Value">
              <TextInput type="number" value={valueInput} onChange={(e) => setValueInput(e.target.value)} aria-label="Value" />
            </Field>
          )}

          <ErrorBanner message={error} />

          <div className="flex flex-wrap gap-2">
            <PrimaryButton onClick={execute}>Execute</PrimaryButton>
            <SecondaryButton onClick={resetStack}>
              <RefreshCcw size={14} className="mr-1 inline" /> Reset
            </SecondaryButton>
          </div>

          <ComplexityPanel learn={stackLearnInfo} complexity={operation.complexity} />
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
          <StackVisualizer state={displayState} />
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
