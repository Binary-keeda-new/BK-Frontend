"use client";

import { useMemo, useState, useEffect } from "react";
import { Dices, RefreshCcw, Calculator } from "lucide-react";
import { VisualizerWorkspace } from "@/components/workspace/VisualizerWorkspace";
import { ExecutionControls } from "@/components/workspace/ExecutionControls";
import { CodeEditorPanel } from "@/components/workspace/CodeEditorPanel";
import { StepExplanation } from "@/components/workspace/StepExplanation";
import { ComplexityPanel } from "@/components/workspace/ComplexityPanel";
import { MedianVisualizer } from "@/components/visualizers/MedianVisualizer";
import { Field, TextInput, PrimaryButton, SecondaryButton, ErrorBanner } from "@/components/workspace/controls";
import { useExecutionPlayer } from "@/lib/engine/useExecutionPlayer";
import { DEFAULT_LANGUAGE, type Language } from "@/lib/engine/types";
import { findTopic } from "@/lib/topics/registry";
import { medianOperation } from "@/lib/topics/median-two-sorted-arrays/engine";
import { medianLearnInfo } from "@/lib/topics/median-two-sorted-arrays/meta";
import type { MedianState } from "@/lib/topics/median-two-sorted-arrays/types";

const topic = findTopic("median-two-sorted-arrays")!;

function parseArray(text: string): number[] | null {
  const parts = text.split(",").map((s) => s.trim()).filter(Boolean);
  if (parts.length === 0) return [];
  const nums = parts.map(Number);
  return nums.some(Number.isNaN) ? null : nums;
}

function randomSortedArray(len: number): number[] {
  const vals = new Set<number>();
  while (vals.size < len) vals.add(Math.floor(Math.random() * 50) + 1);
  return [...vals].sort((a, b) => a - b);
}

export default function MedianPage() {
  const [array1Text, setArray1Text] = useState("1, 3");
  const [array2Text, setArray2Text] = useState("2");
  const [error, setError] = useState<string | null>(null);
  const [language, setLanguage] = useState<Language>(DEFAULT_LANGUAGE);
  const [editedCode, setEditedCode] = useState("");

  const player = useExecutionPlayer<MedianState>();
  const originalCode = medianOperation.sourceByLanguage[language]?.code ?? "";

  useEffect(() => {
    setEditedCode(originalCode);
  }, [originalCode]);

  const activeLine = useMemo(() => {
    const tag = player.currentStep?.tag;
    if (!tag) return null;
    return medianOperation.sourceByLanguage[language]?.lineMap[tag] ?? null;
  }, [player.currentStep, language]);

  function run() {
    const array1 = parseArray(array1Text);
    const array2 = parseArray(array2Text);
    if (array1 === null || array2 === null) {
      setError("Enter comma-separated numbers (or leave an array blank for empty).");
      return;
    }
    setError(null);
    const trace = medianOperation.run({ array1, array2 });
    const last = trace.steps[trace.steps.length - 1];
    if (last.tag === "error") setError(last.explanation);
    player.loadTrace(trace);
  }

  function randomize() {
    setArray1Text(randomSortedArray(2 + Math.floor(Math.random() * 3)).join(", "));
    setArray2Text(randomSortedArray(2 + Math.floor(Math.random() * 3)).join(", "));
    setError(null);
    player.loadTrace(null);
  }

  function reset() {
    setError(null);
    player.loadTrace(null);
  }

  const displayState: MedianState = player.currentStep?.state ?? {
    array1: parseArray(array1Text) ?? [],
    array2: parseArray(array2Text) ?? [],
    merged: [],
    i: null,
    j: null,
    median: null,
  };

  return (
    <VisualizerWorkspace
      topic={topic}
      controls={
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-text-primary">Median of Two Sorted Arrays</h2>
          <p className="text-xs text-text-secondary">{medianOperation.description}</p>

          <Field label="Array 1 (sorted, comma-separated)">
            <TextInput value={array1Text} onChange={(e) => setArray1Text(e.target.value)} aria-label="Array 1" />
          </Field>
          <Field label="Array 2 (sorted, comma-separated)">
            <TextInput value={array2Text} onChange={(e) => setArray2Text(e.target.value)} aria-label="Array 2" />
          </Field>

          <ErrorBanner message={error} />

          <div className="flex flex-wrap gap-2">
            <PrimaryButton onClick={run}>
              <Calculator size={14} className="mr-1 inline" /> Find Median
            </PrimaryButton>
            <SecondaryButton onClick={randomize}>
              <Dices size={14} className="mr-1 inline" /> Randomize
            </SecondaryButton>
            <SecondaryButton onClick={reset}>
              <RefreshCcw size={14} className="mr-1 inline" /> Reset
            </SecondaryButton>
          </div>

          <ComplexityPanel learn={medianLearnInfo} complexity={medianOperation.complexity} />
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
          <MedianVisualizer state={displayState} />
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
