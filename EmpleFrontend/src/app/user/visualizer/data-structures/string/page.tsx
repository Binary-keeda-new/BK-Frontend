"use client";

import { useMemo, useState, useEffect } from "react";
import { RefreshCcw } from "lucide-react";
import { VisualizerWorkspace } from "@/components/workspace/VisualizerWorkspace";
import { ExecutionControls } from "@/components/workspace/ExecutionControls";
import { CodeEditorPanel } from "@/components/workspace/CodeEditorPanel";
import { StepExplanation } from "@/components/workspace/StepExplanation";
import { ComplexityPanel } from "@/components/workspace/ComplexityPanel";
import { StringVisualizer } from "@/components/visualizers/StringVisualizer";
import { Field, TextInput, PrimaryButton, SecondaryButton, ErrorBanner, OperationTabs } from "@/components/workspace/controls";
import { useExecutionPlayer } from "@/lib/engine/useExecutionPlayer";
import { DEFAULT_LANGUAGE, type Language } from "@/lib/engine/types";
import { findTopic } from "@/lib/topics/registry";
import { stringOperations } from "@/lib/topics/string/operations";
import { stringLearnInfo } from "@/lib/topics/string/meta";
import type { StringState } from "@/lib/topics/string/types";

const topic = findTopic("string")!;
const INITIAL_STRING = "HELLO";

type OpId = "access" | "insert" | "update" | "delete";

export default function StringPage() {
  const [opId, setOpId] = useState<OpId>("insert");
  const [baseChars, setBaseChars] = useState<string[]>(INITIAL_STRING.split(""));
  const [indexInput, setIndexInput] = useState("0");
  const [charInput, setCharInput] = useState("X");
  const [error, setError] = useState<string | null>(null);
  const [language, setLanguage] = useState<Language>(DEFAULT_LANGUAGE);
  const [editedCode, setEditedCode] = useState("");

  const player = useExecutionPlayer<StringState>();
  const operation = stringOperations.find((o) => o.id === opId)!;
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
    if (Number.isNaN(idx)) {
      setError("Enter a valid numeric index.");
      return;
    }
    const ch = charInput.charAt(0) || " ";

    let trace;
    if (opId === "access") {
      trace = operation.run({ chars: baseChars, index: idx });
    } else if (opId === "insert") {
      trace = operation.run({ chars: baseChars, index: idx, char: ch });
    } else if (opId === "update") {
      trace = operation.run({ chars: baseChars, index: idx, char: ch });
    } else {
      trace = operation.run({ chars: baseChars, index: idx });
    }

    const lastStep = trace.steps[trace.steps.length - 1];
    if (lastStep.tag === "error") {
      setError(lastStep.explanation);
    } else if (opId !== "access") {
      setBaseChars(lastStep.state.chars);
    }
    player.loadTrace(trace);
  }

  function reset() {
    setBaseChars(INITIAL_STRING.split(""));
    setError(null);
    player.loadTrace(null);
  }

  const displayState: StringState = player.currentStep?.state ?? {
    chars: baseChars,
    highlight: [],
    highlightKind: "none",
  };

  return (
    <VisualizerWorkspace
      topic={topic}
      controls={
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-text-primary">String Operations</h2>
          <OperationTabs
            options={stringOperations.map((o) => ({ id: o.id as OpId, label: o.label }))}
            value={opId}
            onChange={(v) => {
              setOpId(v);
              setError(null);
              player.loadTrace(null);
            }}
          />
          <p className="text-xs text-text-secondary">{operation.description}</p>

          <div className="grid grid-cols-2 gap-3">
            <Field label="Index" hint={`0 to ${opId === "insert" ? baseChars.length : Math.max(baseChars.length - 1, 0)}`}>
              <TextInput type="number" value={indexInput} onChange={(e) => setIndexInput(e.target.value)} aria-label="Index" />
            </Field>
            {(opId === "insert" || opId === "update") && (
              <Field label="Character">
                <TextInput maxLength={1} value={charInput} onChange={(e) => setCharInput(e.target.value)} aria-label="Character" />
              </Field>
            )}
          </div>

          <ErrorBanner message={error} />

          <div className="flex flex-wrap gap-2">
            <PrimaryButton onClick={execute}>Execute</PrimaryButton>
            <SecondaryButton onClick={reset}>
              <RefreshCcw size={14} className="mr-1 inline" /> Reset
            </SecondaryButton>
          </div>

          <ComplexityPanel learn={stringLearnInfo} complexity={operation.complexity} />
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
          <StringVisualizer state={displayState} />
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
