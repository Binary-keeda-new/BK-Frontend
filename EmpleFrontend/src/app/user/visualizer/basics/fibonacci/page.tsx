"use client";

import { useMemo, useState, useEffect } from "react";
import { Play, RefreshCcw } from "lucide-react";
import { VisualizerWorkspace } from "@/components/workspace/VisualizerWorkspace";
import { ExecutionControls } from "@/components/workspace/ExecutionControls";
import { CodeEditorPanel } from "@/components/workspace/CodeEditorPanel";
import { StepExplanation } from "@/components/workspace/StepExplanation";
import { ComplexityPanel } from "@/components/workspace/ComplexityPanel";
import { FibonacciVisualizer } from "@/components/visualizers/FibonacciVisualizer";
import { Field, TextInput, PrimaryButton, SecondaryButton, ErrorBanner } from "@/components/workspace/controls";
import { useExecutionPlayer } from "@/lib/engine/useExecutionPlayer";
import { DEFAULT_LANGUAGE, type Language } from "@/lib/engine/types";
import { findTopic } from "@/lib/topics/registry";
import { fibonacciOperation } from "@/lib/topics/fibonacci/engine";
import { fibonacciLearnInfo } from "@/lib/topics/fibonacci/meta";
import type { FibonacciState } from "@/lib/topics/fibonacci/types";

const topic = findTopic("fibonacci")!;
const MAX_N = 15;

export default function FibonacciPage() {
  const [nText, setNText] = useState("10");
  const [error, setError] = useState<string | null>(null);
  const [language, setLanguage] = useState<Language>(DEFAULT_LANGUAGE);
  const [editedCode, setEditedCode] = useState("");

  const player = useExecutionPlayer<FibonacciState>();
  const originalCode = fibonacciOperation.sourceByLanguage[language]?.code ?? "";

  useEffect(() => {
    setEditedCode(originalCode);
  }, [originalCode]);

  const activeLine = useMemo(() => {
    const tag = player.currentStep?.tag;
    if (!tag) return null;
    return fibonacciOperation.sourceByLanguage[language]?.lineMap[tag] ?? null;
  }, [player.currentStep, language]);

  function run() {
    const n = parseInt(nText, 10);
    if (Number.isNaN(n) || n < 1 || n > MAX_N) {
      setError(`Enter a whole number from 1 to ${MAX_N}.`);
      return;
    }
    setError(null);
    player.loadTrace(fibonacciOperation.run({ n }));
  }

  function reset() {
    setError(null);
    player.loadTrace(null);
  }

  const displayState: FibonacciState = player.currentStep?.state ?? { sequence: [], newIndex: null, sourceIndices: null };

  return (
    <VisualizerWorkspace
      topic={topic}
      controls={
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-text-primary">Fibonacci Number</h2>
          <p className="text-xs text-text-secondary">{fibonacciOperation.description}</p>

          <Field label="Number of terms" hint={`1 to ${MAX_N}`}>
            <TextInput type="number" value={nText} onChange={(e) => setNText(e.target.value)} aria-label="Number of terms" />
          </Field>

          <ErrorBanner message={error} />

          <div className="flex flex-wrap gap-2">
            <PrimaryButton onClick={run}>
              <Play size={14} className="mr-1 inline" /> Build
            </PrimaryButton>
            <SecondaryButton onClick={reset}>
              <RefreshCcw size={14} className="mr-1 inline" /> Reset
            </SecondaryButton>
          </div>

          <ComplexityPanel learn={fibonacciLearnInfo} complexity={fibonacciOperation.complexity} />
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
          <FibonacciVisualizer state={displayState} />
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
