"use client";

import { useMemo, useState, useEffect } from "react";
import { Dices, RefreshCcw, Play } from "lucide-react";
import { VisualizerWorkspace } from "@/components/workspace/VisualizerWorkspace";
import { ExecutionControls } from "@/components/workspace/ExecutionControls";
import { CodeEditorPanel } from "@/components/workspace/CodeEditorPanel";
import { StepExplanation } from "@/components/workspace/StepExplanation";
import { ComplexityPanel } from "@/components/workspace/ComplexityPanel";
import { MissingNumberVisualizer } from "@/components/visualizers/MissingNumberVisualizer";
import { Field, TextInput, PrimaryButton, SecondaryButton, ErrorBanner } from "@/components/workspace/controls";
import { useExecutionPlayer } from "@/lib/engine/useExecutionPlayer";
import { DEFAULT_LANGUAGE, type Language } from "@/lib/engine/types";
import { findTopic } from "@/lib/topics/registry";
import { missingNumberOperation } from "@/lib/topics/missing-number/engine";
import { missingNumberLearnInfo } from "@/lib/topics/missing-number/meta";
import type { MissingNumberState } from "@/lib/topics/missing-number/types";

const topic = findTopic("missing-number")!;

function makeArray(n: number): number[] {
  const full = Array.from({ length: n }, (_, i) => i + 1);
  const removeIdx = Math.floor(Math.random() * n);
  full.splice(removeIdx, 1);
  return full;
}

const SEED_ARRAY_TEXT = "1, 2, 3, 5, 6, 7, 8";

export default function MissingNumberPage() {
  const [nText, setNText] = useState("8");
  const [arrayText, setArrayText] = useState(SEED_ARRAY_TEXT);
  const [error, setError] = useState<string | null>(null);
  const [language, setLanguage] = useState<Language>(DEFAULT_LANGUAGE);
  const [editedCode, setEditedCode] = useState("");

  const player = useExecutionPlayer<MissingNumberState>();
  const originalCode = missingNumberOperation.sourceByLanguage[language]?.code ?? "";

  useEffect(() => {
    setEditedCode(originalCode);
  }, [originalCode]);

  const activeLine = useMemo(() => {
    const tag = player.currentStep?.tag;
    if (!tag) return null;
    return missingNumberOperation.sourceByLanguage[language]?.lineMap[tag] ?? null;
  }, [player.currentStep, language]);

  function run() {
    const n = parseInt(nText, 10);
    const array = arrayText.split(",").map((s) => s.trim()).filter(Boolean).map(Number);
    if (Number.isNaN(n) || n < 2) {
      setError("Enter a valid n (at least 2).");
      return;
    }
    if (array.some(Number.isNaN)) {
      setError("Enter a comma-separated list of numbers.");
      return;
    }
    setError(null);
    const trace = missingNumberOperation.run({ array, n });
    const last = trace.steps[trace.steps.length - 1];
    if (last.tag === "error") setError(last.explanation);
    player.loadTrace(trace);
  }

  function randomize() {
    const n = 5 + Math.floor(Math.random() * 6);
    setNText(String(n));
    setArrayText(makeArray(n).join(", "));
    setError(null);
    player.loadTrace(null);
  }

  function reset() {
    setError(null);
    player.loadTrace(null);
  }

  const parsedArray = arrayText.split(",").map((s) => s.trim()).filter(Boolean).map(Number).filter((x) => !Number.isNaN(x));
  const displayState: MissingNumberState = player.currentStep?.state ?? {
    array: parsedArray,
    n: parseInt(nText, 10) || 0,
    scanIndex: null,
    actualSum: 0,
    expectedSum: 0,
    missing: null,
  };

  return (
    <VisualizerWorkspace
      topic={topic}
      controls={
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-text-primary">Find the Missing Number</h2>
          <p className="text-xs text-text-secondary">{missingNumberOperation.description}</p>

          <Field label="n (numbers are 1..n)">
            <TextInput type="number" value={nText} onChange={(e) => setNText(e.target.value)} aria-label="n" />
          </Field>
          <Field label="Array (comma-separated, length n-1)">
            <TextInput value={arrayText} onChange={(e) => setArrayText(e.target.value)} aria-label="Array values" />
          </Field>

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

          <ComplexityPanel learn={missingNumberLearnInfo} complexity={missingNumberOperation.complexity} />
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
          <MissingNumberVisualizer state={displayState} />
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
