"use client";

import { useMemo, useState, useEffect } from "react";
import { Dices, RefreshCcw } from "lucide-react";
import { VisualizerWorkspace } from "@/components/workspace/VisualizerWorkspace";
import { ExecutionControls } from "@/components/workspace/ExecutionControls";
import { CodeEditorPanel } from "@/components/workspace/CodeEditorPanel";
import { StepExplanation } from "@/components/workspace/StepExplanation";
import { ComplexityPanel } from "@/components/workspace/ComplexityPanel";
import { ArrayVisualizer } from "@/components/visualizers/ArrayVisualizer";
import { Field, TextInput, PrimaryButton, SecondaryButton, ErrorBanner, OperationTabs } from "@/components/workspace/controls";
import { useExecutionPlayer } from "@/lib/engine/useExecutionPlayer";
import { DEFAULT_LANGUAGE, type Language } from "@/lib/engine/types";
import { findTopic } from "@/lib/topics/registry";
import { arrayOperations } from "@/lib/topics/array/operations";
import { arrayLearnInfo } from "@/lib/topics/array/meta";
import type { ArrayState } from "@/lib/topics/array/types";

const topic = findTopic("array")!;
const INITIAL_ARRAY = [12, 45, 3, 27, 8];
const INITIAL_CAPACITY = 8;

type OpId = "insert" | "delete" | "update";

function randomArray(): number[] {
  const len = 3 + Math.floor(Math.random() * 5);
  return Array.from({ length: len }, () => Math.floor(Math.random() * 90) + 1);
}

export default function ArrayPage() {
  const [opId, setOpId] = useState<OpId>("insert");
  const [baseArray, setBaseArray] = useState<number[]>(INITIAL_ARRAY);
  const [capacity, setCapacity] = useState(INITIAL_CAPACITY);
  const [indexInput, setIndexInput] = useState("0");
  const [valueInput, setValueInput] = useState("10");
  const [error, setError] = useState<string | null>(null);
  const [language, setLanguage] = useState<Language>(DEFAULT_LANGUAGE);
  const [editedCode, setEditedCode] = useState<string>("");

  const player = useExecutionPlayer<ArrayState>();
  const operation = arrayOperations.find((o) => o.id === opId)!;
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
    const idx = parseInt(indexInput, 10);
    const val = parseInt(valueInput, 10);
    if (opId !== "delete" && Number.isNaN(val)) {
      setError("Please enter a valid numeric value.");
      return;
    }
    if (Number.isNaN(idx)) {
      setError("Please enter a valid numeric index.");
      return;
    }

    let trace;
    if (opId === "insert") {
      trace = operation.run({ array: baseArray, capacity, index: idx, value: val });
    } else if (opId === "delete") {
      trace = operation.run({ array: baseArray, capacity, index: idx });
    } else {
      trace = operation.run({ array: baseArray, capacity, index: idx, value: val });
    }

    const lastStep = trace.steps[trace.steps.length - 1];
    if (lastStep.tag === "error") {
      setError(lastStep.explanation);
    } else {
      setBaseArray(lastStep.state.array);
      setCapacity(lastStep.state.capacity);
    }
    player.loadTrace(trace);
  }

  function resetArray() {
    setBaseArray(INITIAL_ARRAY);
    setCapacity(INITIAL_CAPACITY);
    setError(null);
    player.loadTrace(null);
  }

  function randomize() {
    setBaseArray(randomArray());
    setCapacity(INITIAL_CAPACITY);
    setError(null);
    player.loadTrace(null);
  }

  const displayState: ArrayState = player.currentStep?.state ?? {
    array: baseArray,
    capacity,
    highlight: [],
    highlightKind: "none",
  };

  return (
    <VisualizerWorkspace
      topic={topic}
      controls={
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-text-primary">Array Operations</h2>
          <OperationTabs
            options={arrayOperations.map((o) => ({ id: o.id as OpId, label: o.label }))}
            value={opId}
            onChange={(v) => {
              setOpId(v);
              setError(null);
              player.loadTrace(null);
            }}
          />
          <p className="text-xs text-text-secondary">{operation.description}</p>

          <div className="grid grid-cols-2 gap-3">
            <Field label="Index" hint={`0 to ${opId === "insert" ? baseArray.length : Math.max(baseArray.length - 1, 0)}`}>
              <TextInput
                type="number"
                value={indexInput}
                onChange={(e) => setIndexInput(e.target.value)}
                aria-label="Index"
              />
            </Field>
            {opId !== "delete" && (
              <Field label="Value">
                <TextInput
                  type="number"
                  value={valueInput}
                  onChange={(e) => setValueInput(e.target.value)}
                  aria-label="Value"
                />
              </Field>
            )}
          </div>

          <ErrorBanner message={error} />

          <div className="flex flex-wrap gap-2">
            <PrimaryButton onClick={execute}>Execute</PrimaryButton>
            <SecondaryButton onClick={resetArray}>
              <RefreshCcw size={14} className="mr-1 inline" /> Reset Array
            </SecondaryButton>
            <SecondaryButton onClick={randomize}>
              <Dices size={14} className="mr-1 inline" /> Randomize
            </SecondaryButton>
          </div>

          <ComplexityPanel learn={arrayLearnInfo} complexity={operation.complexity} />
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
          <ArrayVisualizer state={displayState} />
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
