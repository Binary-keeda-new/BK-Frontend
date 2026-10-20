"use client";

import { useMemo, useState, useEffect } from "react";
import { Play, RefreshCcw } from "lucide-react";
import { VisualizerWorkspace } from "@/components/workspace/VisualizerWorkspace";
import { ExecutionControls } from "@/components/workspace/ExecutionControls";
import { CodeEditorPanel } from "@/components/workspace/CodeEditorPanel";
import { StepExplanation } from "@/components/workspace/StepExplanation";
import { ComplexityPanel } from "@/components/workspace/ComplexityPanel";
import { PrimeNumberVisualizer } from "@/components/visualizers/PrimeNumberVisualizer";
import { Field, TextInput, PrimaryButton, SecondaryButton, ErrorBanner } from "@/components/workspace/controls";
import { useExecutionPlayer } from "@/lib/engine/useExecutionPlayer";
import { DEFAULT_LANGUAGE, type Language } from "@/lib/engine/types";
import { findTopic } from "@/lib/topics/registry";
import { primeOperation } from "@/lib/topics/prime-number/engine";
import { primeNumberLearnInfo } from "@/lib/topics/prime-number/meta";
import type { PrimeState } from "@/lib/topics/prime-number/types";

const topic = findTopic("prime-number")!;

export default function PrimeNumberPage() {
  const [valueText, setValueText] = useState("97");
  const [error, setError] = useState<string | null>(null);
  const [language, setLanguage] = useState<Language>(DEFAULT_LANGUAGE);
  const [editedCode, setEditedCode] = useState("");

  const player = useExecutionPlayer<PrimeState>();
  const originalCode = primeOperation.sourceByLanguage[language]?.code ?? "";

  useEffect(() => {
    setEditedCode(originalCode);
  }, [originalCode]);

  const activeLine = useMemo(() => {
    const tag = player.currentStep?.tag;
    if (!tag) return null;
    return primeOperation.sourceByLanguage[language]?.lineMap[tag] ?? null;
  }, [player.currentStep, language]);

  function run() {
    const number = parseInt(valueText, 10);
    if (Number.isNaN(number)) {
      setError("Enter a valid whole number.");
      return;
    }
    if (number > 10000) {
      setError("Please use a number up to 10,000 so the divisor row stays readable.");
      return;
    }
    setError(null);
    player.loadTrace(primeOperation.run({ number }));
  }

  function reset() {
    setError(null);
    player.loadTrace(null);
  }

  const displayState: PrimeState = player.currentStep?.state ?? {
    number: parseInt(valueText, 10) || 0,
    divisor: null,
    checkedDivisors: [],
    isPrime: null,
  };

  return (
    <VisualizerWorkspace
      topic={topic}
      controls={
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-text-primary">Prime Number</h2>
          <p className="text-xs text-text-secondary">{primeOperation.description}</p>

          <Field label="Number">
            <TextInput type="number" value={valueText} onChange={(e) => setValueText(e.target.value)} aria-label="Number" />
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

          <ComplexityPanel learn={primeNumberLearnInfo} complexity={primeOperation.complexity} />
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
          <PrimeNumberVisualizer state={displayState} />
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
