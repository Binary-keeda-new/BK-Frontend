"use client";

import { useMemo, useState, useEffect } from "react";
import { Play, RefreshCcw } from "lucide-react";
import { VisualizerWorkspace } from "@/components/workspace/VisualizerWorkspace";
import { ExecutionControls } from "@/components/workspace/ExecutionControls";
import { CodeEditorPanel } from "@/components/workspace/CodeEditorPanel";
import { StepExplanation } from "@/components/workspace/StepExplanation";
import { ComplexityPanel } from "@/components/workspace/ComplexityPanel";
import { RecursionVisualizer } from "@/components/visualizers/RecursionVisualizer";
import { IterativeFactorialVisualizer } from "@/components/visualizers/IterativeFactorialVisualizer";
import { Field, TextInput, PrimaryButton, SecondaryButton, ErrorBanner, OperationTabs } from "@/components/workspace/controls";
import { useExecutionPlayer } from "@/lib/engine/useExecutionPlayer";
import { DEFAULT_LANGUAGE, type Language } from "@/lib/engine/types";
import { findTopic } from "@/lib/topics/registry";
import { recursionOperation } from "@/lib/topics/recursion/engine";
import { iterativeFactorialOperation } from "@/lib/topics/factorial/engine";
import { factorialLearnInfo } from "@/lib/topics/factorial/meta";
import type { RecursionState } from "@/lib/topics/recursion/types";
import type { IterativeFactorialState } from "@/lib/topics/factorial/types";

const topic = findTopic("factorial")!;
const MAX_N = 10;

type Mode = "recursive" | "iterative";

export default function FactorialPage() {
  const [mode, setMode] = useState<Mode>("recursive");
  const [nText, setNText] = useState("5");
  const [error, setError] = useState<string | null>(null);
  const [language, setLanguage] = useState<Language>(DEFAULT_LANGUAGE);
  const [editedCode, setEditedCode] = useState("");

  const recursivePlayer = useExecutionPlayer<RecursionState>();
  const iterativePlayer = useExecutionPlayer<IterativeFactorialState>();

  const operation = mode === "recursive" ? recursionOperation : iterativeFactorialOperation;
  const activePlayer = mode === "recursive" ? recursivePlayer : iterativePlayer;
  const originalCode = operation.sourceByLanguage[language]?.code ?? "";

  useEffect(() => {
    setEditedCode(originalCode);
  }, [originalCode]);

  const activeLine = useMemo(() => {
    const tag = activePlayer.currentStep?.tag;
    if (!tag) return null;
    return operation.sourceByLanguage[language]?.lineMap[tag] ?? null;
  }, [activePlayer.currentStep, operation, language]);

  function run() {
    const n = parseInt(nText, 10);
    if (Number.isNaN(n) || n < 0 || n > MAX_N) {
      setError(`Enter a whole number from 0 to ${MAX_N}.`);
      return;
    }
    setError(null);
    if (mode === "recursive") {
      recursivePlayer.loadTrace(recursionOperation.run({ n }));
    } else {
      iterativePlayer.loadTrace(iterativeFactorialOperation.run({ n }));
    }
  }

  function reset() {
    setError(null);
    recursivePlayer.loadTrace(null);
    iterativePlayer.loadTrace(null);
  }

  const recursiveState: RecursionState = recursivePlayer.currentStep?.state ?? { callStack: [], highlightId: null, phase: "calling" };
  const iterativeState: IterativeFactorialState = iterativePlayer.currentStep?.state ?? { n: parseInt(nText, 10) || 0, i: null, result: 1 };

  return (
    <VisualizerWorkspace
      topic={topic}
      controls={
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-text-primary">Factorial</h2>
          <OperationTabs
            options={[
              { id: "recursive" as Mode, label: "Recursive" },
              { id: "iterative" as Mode, label: "Iterative" },
            ]}
            value={mode}
            onChange={(v) => {
              setMode(v);
              setError(null);
            }}
          />
          <p className="text-xs text-text-secondary">{operation.description}</p>

          <Field label="n" hint={`0 to ${MAX_N}`}>
            <TextInput type="number" value={nText} onChange={(e) => setNText(e.target.value)} aria-label="n" />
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

          <ComplexityPanel learn={factorialLearnInfo} complexity={operation.complexity} />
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
          loadToken={`${mode}:${language}`}
        />
      }
      visualization={
        <div className="space-y-4">
          <ExecutionControls
            isPlaying={activePlayer.isPlaying}
            stepIndex={activePlayer.stepIndex}
            totalSteps={activePlayer.totalSteps}
            speed={activePlayer.speed}
            onPlay={activePlayer.play}
            onPause={activePlayer.pause}
            onNext={activePlayer.next}
            onPrevious={activePlayer.previous}
            onReset={activePlayer.reset}
            onSpeedChange={activePlayer.setSpeed}
          />
          {mode === "recursive" ? (
            <RecursionVisualizer state={recursiveState} />
          ) : (
            <IterativeFactorialVisualizer state={iterativeState} />
          )}
          <StepExplanation
            explanation={activePlayer.currentStep?.explanation ?? null}
            isFinal={activePlayer.currentStep?.isFinal}
            metrics={activePlayer.currentStep?.metrics}
          />
        </div>
      }
    />
  );
}
