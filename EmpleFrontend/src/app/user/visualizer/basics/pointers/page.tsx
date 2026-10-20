"use client";

import { useMemo, useState, useEffect } from "react";
import { Play, RefreshCcw } from "lucide-react";
import { VisualizerWorkspace } from "@/components/workspace/VisualizerWorkspace";
import { ExecutionControls } from "@/components/workspace/ExecutionControls";
import { CodeEditorPanel } from "@/components/workspace/CodeEditorPanel";
import { StepExplanation } from "@/components/workspace/StepExplanation";
import { ComplexityPanel } from "@/components/workspace/ComplexityPanel";
import { MemoryVisualizer } from "@/components/visualizers/MemoryVisualizer";
import { Field, TextInput, PrimaryButton, SecondaryButton, ErrorBanner, OperationTabs } from "@/components/workspace/controls";
import { useExecutionPlayer } from "@/lib/engine/useExecutionPlayer";
import { DEFAULT_LANGUAGE, type Language } from "@/lib/engine/types";
import { findTopic } from "@/lib/topics/registry";
import { pointerOperations } from "@/lib/topics/pointers/operations";
import { pointersLearnInfo } from "@/lib/topics/pointers/meta";
import { VARIABLE_ADDRESS } from "@/lib/topics/pointers/engine";
import type { PointerState } from "@/lib/topics/pointers/types";

const topic = findTopic("pointers")!;

type OpId = "declare" | "read" | "write";

export default function PointersPage() {
  const [opId, setOpId] = useState<OpId>("declare");
  const [variableValue, setVariableValue] = useState(42);
  const [pointerValue, setPointerValue] = useState<string | null>(null);
  const [newValueInput, setNewValueInput] = useState("100");
  const [error, setError] = useState<string | null>(null);
  const [language, setLanguage] = useState<Language>(DEFAULT_LANGUAGE);
  const [editedCode, setEditedCode] = useState("");

  const player = useExecutionPlayer<PointerState>();
  const operation = pointerOperations.find((o) => o.id === opId)!;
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
    if (opId === "declare") {
      trace = operation.run({ value: variableValue });
    } else if (opId === "read") {
      trace = operation.run({ value: variableValue, pointerValue });
    } else {
      const newValue = parseInt(newValueInput, 10);
      if (Number.isNaN(newValue)) {
        setError("Enter a valid numeric value.");
        return;
      }
      trace = operation.run({ value: variableValue, pointerValue, newValue });
    }

    const last = trace.steps[trace.steps.length - 1];
    if (last.tag === "error") {
      setError(last.explanation);
    } else {
      setVariableValue(last.state.variableValue);
      if (last.state.pointerValue !== null) setPointerValue(last.state.pointerValue);
    }
    player.loadTrace(trace);
  }

  function reset() {
    setVariableValue(42);
    setPointerValue(null);
    setError(null);
    player.loadTrace(null);
  }

  const displayState: PointerState = player.currentStep?.state ?? {
    variableValue,
    variableAddress: VARIABLE_ADDRESS,
    pointerValue,
    highlightKind: "none",
    readResult: null,
  };

  const cells = [
    { id: "variable", label: "variable", address: displayState.variableAddress, value: displayState.variableValue, highlightKind: displayState.highlightKind },
    ...(displayState.pointerValue !== null
      ? [{ id: "pointer", label: "pointer", value: displayState.pointerValue, highlightKind: displayState.highlightKind }]
      : []),
  ];

  return (
    <VisualizerWorkspace
      topic={topic}
      controls={
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-text-primary">Pointers</h2>
          <OperationTabs
            options={pointerOperations.map((o) => ({ id: o.id as OpId, label: o.label }))}
            value={opId}
            onChange={(v) => {
              setOpId(v);
              setError(null);
              player.loadTrace(null);
            }}
          />
          <p className="text-xs text-text-secondary">{operation.description}</p>

          {opId === "declare" && (
            <Field label="Initial value">
              <TextInput type="number" value={variableValue} onChange={(e) => setVariableValue(parseInt(e.target.value, 10) || 0)} aria-label="Initial value" />
            </Field>
          )}
          {opId === "write" && (
            <Field label="New value">
              <TextInput type="number" value={newValueInput} onChange={(e) => setNewValueInput(e.target.value)} aria-label="New value" />
            </Field>
          )}

          <ErrorBanner message={error} />

          <div className="flex flex-wrap gap-2">
            <PrimaryButton onClick={execute}>
              <Play size={14} className="mr-1 inline" /> Execute
            </PrimaryButton>
            <SecondaryButton onClick={reset}>
              <RefreshCcw size={14} className="mr-1 inline" /> Reset
            </SecondaryButton>
          </div>

          <ComplexityPanel learn={pointersLearnInfo} complexity={operation.complexity} />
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
          <MemoryVisualizer cells={cells} arrows={[displayState.pointerValue !== null]} />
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
