"use client";

import { useMemo, useState, useEffect } from "react";
import { RefreshCcw } from "lucide-react";
import { VisualizerWorkspace } from "@/components/workspace/VisualizerWorkspace";
import { ExecutionControls } from "@/components/workspace/ExecutionControls";
import { CodeEditorPanel } from "@/components/workspace/CodeEditorPanel";
import { StepExplanation } from "@/components/workspace/StepExplanation";
import { ComplexityPanel } from "@/components/workspace/ComplexityPanel";
import { ConversionVisualizer } from "@/components/visualizers/ConversionVisualizer";
import { Field, TextInput, PrimaryButton, SecondaryButton, ErrorBanner, OperationTabs } from "@/components/workspace/controls";
import { useExecutionPlayer } from "@/lib/engine/useExecutionPlayer";
import { DEFAULT_LANGUAGE, type Language } from "@/lib/engine/types";
import { findTopic } from "@/lib/topics/registry";
import { conversionOperations } from "@/lib/topics/stack-queue-interconversion/operations";
import { conversionLearnInfo } from "@/lib/topics/stack-queue-interconversion/meta";
import type { ConversionState } from "@/lib/topics/stack-queue-interconversion/types";

const topic = findTopic("stack-queue-interconversion")!;

type OpId = "push-via-queue" | "pop-via-queue" | "enqueue-via-stacks" | "dequeue-via-stacks";

const QUEUE_MODE_OPS: OpId[] = ["push-via-queue", "pop-via-queue"];

export default function StackQueueInterconversionPage() {
  const [opId, setOpId] = useState<OpId>("push-via-queue");
  const [primary, setPrimary] = useState<number[]>([]);
  const [secondary, setSecondary] = useState<number[]>([]);
  const [valueInput, setValueInput] = useState("10");
  const [error, setError] = useState<string | null>(null);
  const [language, setLanguage] = useState<Language>(DEFAULT_LANGUAGE);
  const [editedCode, setEditedCode] = useState("");

  const player = useExecutionPlayer<ConversionState>();
  const operation = conversionOperations.find((o) => o.id === opId)!;
  const originalCode = operation.sourceByLanguage[language]?.code ?? "";
  const isQueueMode = QUEUE_MODE_OPS.includes(opId);
  const needsValue = opId === "push-via-queue" || opId === "enqueue-via-stacks";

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
    if (opId === "push-via-queue") {
      const val = parseInt(valueInput, 10);
      if (Number.isNaN(val)) {
        setError("Enter a valid numeric value.");
        return;
      }
      trace = operation.run({ primary, value: val });
    } else if (opId === "pop-via-queue") {
      trace = operation.run({ primary });
    } else if (opId === "enqueue-via-stacks") {
      const val = parseInt(valueInput, 10);
      if (Number.isNaN(val)) {
        setError("Enter a valid numeric value.");
        return;
      }
      trace = operation.run({ primary, secondary, value: val });
    } else {
      trace = operation.run({ primary, secondary });
    }

    const lastStep = trace.steps[trace.steps.length - 1];
    if (lastStep.tag === "error") {
      setError(lastStep.explanation);
    } else {
      setPrimary(lastStep.state.primary);
      setSecondary(lastStep.state.secondary);
    }
    player.loadTrace(trace);
  }

  function reset() {
    setPrimary([]);
    setSecondary([]);
    setError(null);
    player.loadTrace(null);
  }

  function changeOp(v: OpId) {
    setOpId(v);
    setError(null);
    player.loadTrace(null);
    // Switching between the queue-backed stack and the stack-backed queue resets the underlying structure,
    // since they model two different data structures, not two views of the same one.
    if (QUEUE_MODE_OPS.includes(v) !== isQueueMode) {
      setPrimary([]);
      setSecondary([]);
    }
  }

  const displayState: ConversionState = player.currentStep?.state ?? {
    primary,
    secondary,
    highlightIndex: null,
    highlightArray: null,
    kind: "none",
    resultValue: null,
  };

  return (
    <VisualizerWorkspace
      topic={topic}
      controls={
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-text-primary">Stack Using Queue &amp; Vice Versa</h2>
          <OperationTabs
            options={conversionOperations.map((o) => ({ id: o.id as OpId, label: o.label }))}
            value={opId}
            onChange={changeOp}
          />
          <p className="text-xs text-text-secondary">{operation.description}</p>

          {needsValue && (
            <Field label="Value">
              <TextInput type="number" value={valueInput} onChange={(e) => setValueInput(e.target.value)} aria-label="Value" />
            </Field>
          )}

          <ErrorBanner message={error} />

          <div className="flex flex-wrap gap-2">
            <PrimaryButton onClick={execute}>Execute</PrimaryButton>
            <SecondaryButton onClick={reset}>
              <RefreshCcw size={14} className="mr-1 inline" /> Reset
            </SecondaryButton>
          </div>

          <ComplexityPanel learn={conversionLearnInfo} complexity={operation.complexity} />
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
          <ConversionVisualizer state={displayState} isQueueMode={isQueueMode} />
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
