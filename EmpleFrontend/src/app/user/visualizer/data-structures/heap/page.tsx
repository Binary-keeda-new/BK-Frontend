"use client";

import { useMemo, useState, useEffect } from "react";
import { RefreshCcw } from "lucide-react";
import { VisualizerWorkspace } from "@/components/workspace/VisualizerWorkspace";
import { ExecutionControls } from "@/components/workspace/ExecutionControls";
import { CodeEditorPanel } from "@/components/workspace/CodeEditorPanel";
import { StepExplanation } from "@/components/workspace/StepExplanation";
import { ComplexityPanel } from "@/components/workspace/ComplexityPanel";
import { HeapVisualizer } from "@/components/visualizers/HeapVisualizer";
import { Field, TextInput, PrimaryButton, SecondaryButton, ErrorBanner, OperationTabs } from "@/components/workspace/controls";
import { useExecutionPlayer } from "@/lib/engine/useExecutionPlayer";
import { DEFAULT_LANGUAGE, type Language } from "@/lib/engine/types";
import { findTopic } from "@/lib/topics/registry";
import { heapOperations } from "@/lib/topics/heap/operations";
import { heapLearnInfo } from "@/lib/topics/heap/meta";
import type { HeapState, HeapMode } from "@/lib/topics/heap/types";

const topic = findTopic("heap")!;
const INITIAL_HEAP = [10, 20, 15, 30, 40];

type OpId = "insert" | "extract" | "peek" | "build";

export default function HeapPage() {
  const [opId, setOpId] = useState<OpId>("insert");
  const [mode, setMode] = useState<HeapMode>("min");
  const [heap, setHeap] = useState<number[]>(INITIAL_HEAP);
  const [valueInput, setValueInput] = useState("25");
  const [arrayInput, setArrayInput] = useState("10, 20, 15, 30, 40, 5, 8");
  const [error, setError] = useState<string | null>(null);
  const [language, setLanguage] = useState<Language>(DEFAULT_LANGUAGE);
  const [editedCode, setEditedCode] = useState("");

  const player = useExecutionPlayer<HeapState>();
  const operation = heapOperations.find((o) => o.id === opId)!;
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
    if (opId === "insert") {
      const val = parseInt(valueInput, 10);
      if (Number.isNaN(val)) {
        setError("Enter a valid numeric value.");
        return;
      }
      trace = operation.run({ heap, mode, value: val });
    } else if (opId === "build") {
      const parts = arrayInput.split(",").map((s) => s.trim()).filter(Boolean).map(Number);
      if (parts.length === 0 || parts.some(Number.isNaN)) {
        setError("Enter a comma-separated list of numbers.");
        return;
      }
      trace = operation.run({ array: parts, mode });
    } else {
      trace = operation.run({ heap, mode });
    }

    const lastStep = trace.steps[trace.steps.length - 1];
    if (lastStep.tag === "error") {
      setError(lastStep.explanation);
    } else if (opId !== "peek") {
      setHeap(lastStep.state.heap);
    }
    player.loadTrace(trace);
  }

  function reset() {
    setHeap(INITIAL_HEAP);
    setError(null);
    player.loadTrace(null);
  }

  const displayState: HeapState = player.currentStep?.state ?? {
    heap,
    highlightIndices: [],
    highlightKind: "none",
    mode,
  };

  return (
    <VisualizerWorkspace
      topic={topic}
      controls={
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-text-primary">Heap Operations</h2>

          <Field label="Heap type">
            <div className="flex gap-1 rounded-lg border border-border-subtle bg-bg-panel p-1">
              {(["min", "max"] as HeapMode[]).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMode(m)}
                  className={`flex-1 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                    mode === m ? "bg-accent-purple text-white" : "text-text-secondary hover:bg-bg-surface-raised"
                  }`}
                >
                  {m === "min" ? "Min-Heap" : "Max-Heap"}
                </button>
              ))}
            </div>
          </Field>

          <OperationTabs
            options={heapOperations.map((o) => ({ id: o.id as OpId, label: o.label }))}
            value={opId}
            onChange={(v) => {
              setOpId(v);
              setError(null);
              player.loadTrace(null);
            }}
          />
          <p className="text-xs text-text-secondary">{operation.description}</p>

          {opId === "insert" && (
            <Field label="Value">
              <TextInput type="number" value={valueInput} onChange={(e) => setValueInput(e.target.value)} aria-label="Value" />
            </Field>
          )}
          {opId === "build" && (
            <Field label="Array (comma-separated)">
              <TextInput value={arrayInput} onChange={(e) => setArrayInput(e.target.value)} aria-label="Array values" />
            </Field>
          )}

          <ErrorBanner message={error} />

          <div className="flex flex-wrap gap-2">
            <PrimaryButton onClick={execute}>Execute</PrimaryButton>
            <SecondaryButton onClick={reset}>
              <RefreshCcw size={14} className="mr-1 inline" /> Reset
            </SecondaryButton>
          </div>

          <ComplexityPanel learn={heapLearnInfo} complexity={operation.complexity} />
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
          <HeapVisualizer state={displayState} />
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
