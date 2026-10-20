"use client";

import { useMemo, useState, useEffect } from "react";
import { Dices, RefreshCcw, Play } from "lucide-react";
import { VisualizerWorkspace } from "@/components/workspace/VisualizerWorkspace";
import { ExecutionControls } from "@/components/workspace/ExecutionControls";
import { CodeEditorPanel } from "@/components/workspace/CodeEditorPanel";
import { StepExplanation } from "@/components/workspace/StepExplanation";
import { ComplexityPanel } from "@/components/workspace/ComplexityPanel";
import { PrimesInRangeVisualizer } from "@/components/visualizers/PrimesInRangeVisualizer";
import { Field, TextInput, PrimaryButton, SecondaryButton, ErrorBanner } from "@/components/workspace/controls";
import { useExecutionPlayer } from "@/lib/engine/useExecutionPlayer";
import { DEFAULT_LANGUAGE, type Language } from "@/lib/engine/types";
import { findTopic } from "@/lib/topics/registry";
import { primesInRangeOperation } from "@/lib/topics/primes-in-range/engine";
import { primesInRangeLearnInfo } from "@/lib/topics/primes-in-range/meta";
import type { PrimesInRangeState } from "@/lib/topics/primes-in-range/types";

const topic = findTopic("primes-in-range")!;

export default function PrimesInRangePage() {
  const [lText, setLText] = useState("10");
  const [rText, setRText] = useState("40");
  const [error, setError] = useState<string | null>(null);
  const [language, setLanguage] = useState<Language>(DEFAULT_LANGUAGE);
  const [editedCode, setEditedCode] = useState("");

  const player = useExecutionPlayer<PrimesInRangeState>();
  const originalCode = primesInRangeOperation.sourceByLanguage[language]?.code ?? "";

  useEffect(() => {
    setEditedCode(originalCode);
  }, [originalCode]);

  const activeLine = useMemo(() => {
    const tag = player.currentStep?.tag;
    if (!tag) return null;
    return primesInRangeOperation.sourceByLanguage[language]?.lineMap[tag] ?? null;
  }, [player.currentStep, language]);

  function run() {
    const l = parseInt(lText, 10);
    const r = parseInt(rText, 10);
    if (Number.isNaN(l) || Number.isNaN(r)) {
      setError("Enter valid numeric bounds.");
      return;
    }
    setError(null);
    const trace = primesInRangeOperation.run({ l, r });
    const last = trace.steps[trace.steps.length - 1];
    if (last.tag === "error") setError(last.explanation);
    player.loadTrace(trace);
  }

  function randomize() {
    const l = 2 + Math.floor(Math.random() * 20);
    const r = l + 10 + Math.floor(Math.random() * 30);
    setLText(String(l));
    setRText(String(Math.min(r, 100)));
    setError(null);
    player.loadTrace(null);
  }

  function reset() {
    setError(null);
    player.loadTrace(null);
  }

  const displayState: PrimesInRangeState = player.currentStep?.state ?? {
    limit: 0, l: parseInt(lText, 10) || 0, r: parseInt(rText, 10) || 0, sieve: [], currentPrime: null, markingMultiple: null, primesInRange: [], phase: "sieve",
  };

  return (
    <VisualizerWorkspace
      topic={topic}
      controls={
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-text-primary">Primes in a Range</h2>
          <p className="text-xs text-text-secondary">{primesInRangeOperation.description}</p>

          <div className="grid grid-cols-2 gap-3">
            <Field label="L">
              <TextInput type="number" value={lText} onChange={(e) => setLText(e.target.value)} aria-label="L" />
            </Field>
            <Field label="R (≤ 100)">
              <TextInput type="number" value={rText} onChange={(e) => setRText(e.target.value)} aria-label="R" />
            </Field>
          </div>

          <ErrorBanner message={error} />

          <div className="flex flex-wrap gap-2">
            <PrimaryButton onClick={run}>
              <Play size={14} className="mr-1 inline" /> Find
            </PrimaryButton>
            <SecondaryButton onClick={randomize}>
              <Dices size={14} className="mr-1 inline" /> Randomize
            </SecondaryButton>
            <SecondaryButton onClick={reset}>
              <RefreshCcw size={14} className="mr-1 inline" /> Reset
            </SecondaryButton>
          </div>

          <ComplexityPanel learn={primesInRangeLearnInfo} complexity={primesInRangeOperation.complexity} />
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
          <PrimesInRangeVisualizer state={displayState} />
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
