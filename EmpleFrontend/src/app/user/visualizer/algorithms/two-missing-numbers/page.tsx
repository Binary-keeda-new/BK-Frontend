"use client";

import { useMemo, useState, useEffect } from "react";
import { Dices, RefreshCcw, Play } from "lucide-react";
import { VisualizerWorkspace } from "@/components/workspace/VisualizerWorkspace";
import { ExecutionControls } from "@/components/workspace/ExecutionControls";
import { CodeEditorPanel } from "@/components/workspace/CodeEditorPanel";
import { StepExplanation } from "@/components/workspace/StepExplanation";
import { ComplexityPanel } from "@/components/workspace/ComplexityPanel";
import { TwoMissingVisualizer } from "@/components/visualizers/TwoMissingVisualizer";
import { Field, TextInput, PrimaryButton, SecondaryButton, ErrorBanner } from "@/components/workspace/controls";
import { useExecutionPlayer } from "@/lib/engine/useExecutionPlayer";
import { DEFAULT_LANGUAGE, type Language } from "@/lib/engine/types";
import { findTopic } from "@/lib/topics/registry";
import { twoMissingOperation } from "@/lib/topics/two-missing-numbers/engine";
import { twoMissingLearnInfo } from "@/lib/topics/two-missing-numbers/meta";
import type { TwoMissingState } from "@/lib/topics/two-missing-numbers/types";

const topic = findTopic("two-missing-numbers")!;

function makeArray(n: number): number[] {
  const full = Array.from({ length: n }, (_, i) => i + 1);
  const i1 = Math.floor(Math.random() * n);
  full.splice(i1, 1);
  const i2 = Math.floor(Math.random() * full.length);
  full.splice(i2, 1);
  return full;
}

const SEED_ARRAY_TEXT = "1, 2, 4, 5, 7, 8";

export default function TwoMissingNumbersPage() {
  const [nText, setNText] = useState("8");
  const [arrayText, setArrayText] = useState(SEED_ARRAY_TEXT);
  const [error, setError] = useState<string | null>(null);
  const [language, setLanguage] = useState<Language>(DEFAULT_LANGUAGE);
  const [editedCode, setEditedCode] = useState("");

  const player = useExecutionPlayer<TwoMissingState>();
  const originalCode = twoMissingOperation.sourceByLanguage[language]?.code ?? "";

  useEffect(() => {
    setEditedCode(originalCode);
  }, [originalCode]);

  const activeLine = useMemo(() => {
    const tag = player.currentStep?.tag;
    if (!tag) return null;
    return twoMissingOperation.sourceByLanguage[language]?.lineMap[tag] ?? null;
  }, [player.currentStep, language]);

  function run() {
    const n = parseInt(nText, 10);
    const array = arrayText.split(",").map((s) => s.trim()).filter(Boolean).map(Number);
    if (Number.isNaN(n) || n < 3) {
      setError("Enter a valid n (at least 3).");
      return;
    }
    if (array.some(Number.isNaN)) {
      setError("Enter a comma-separated list of numbers.");
      return;
    }
    setError(null);
    const trace = twoMissingOperation.run({ array, n });
    const last = trace.steps[trace.steps.length - 1];
    if (last.tag === "error") setError(last.explanation);
    player.loadTrace(trace);
  }

  function randomize() {
    const n = 6 + Math.floor(Math.random() * 5);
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
  const displayState: TwoMissingState = player.currentStep?.state ?? {
    n: parseInt(nText, 10) || 0,
    array: parsedArray,
    sequence: [],
    processedIndex: null,
    phase: "xor",
    xorAll: 0,
    diffBit: null,
    x: 0,
    y: 0,
  };

  return (
    <VisualizerWorkspace
      topic={topic}
      controls={
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-text-primary">Find Two Missing Numbers</h2>
          <p className="text-xs text-text-secondary">{twoMissingOperation.description}</p>

          <Field label="n (numbers are 1..n)">
            <TextInput type="number" value={nText} onChange={(e) => setNText(e.target.value)} aria-label="n" />
          </Field>
          <Field label="Array (comma-separated, length n-2)">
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

          <ComplexityPanel learn={twoMissingLearnInfo} complexity={twoMissingOperation.complexity} />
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
          <TwoMissingVisualizer state={displayState} />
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
